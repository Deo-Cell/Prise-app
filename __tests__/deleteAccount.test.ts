import * as SecureStore from 'expo-secure-store';
import { MockAuthService } from '../src/services/auth';
import { accountPrefix, createLocalPractice, localPractice, practiceKey, PRACTICE_DOMAINS } from '../src/services/practice';
import type { PracticeRemote } from '../src/services/practiceRemote';
import { createSessionPractice } from '../src/services/sessionPractice';
import { secureStore } from '../src/services/store';
import { SupabaseAuthService, type OtpAuthClient } from '../src/services/supabaseAuth';
import { SupabasePracticeRepository } from '../src/services/syncedPractice';
import { createSyncStatus } from '../src/services/syncStatus';
import { memoryPractice } from '../test-utils/memoryPractice';

const reset = (SecureStore as unknown as { __reset: () => void }).__reset;
const get = (k: string) => SecureStore.getItemAsync(k);
const TODAY = '2026-12-06';

function remote(net = { offline: false }) {
  const calls: string[] = [];
  const guard = async (what: string) => {
    calls.push(what);
    if (net.offline) throw new Error('Network request failed');
  };
  const r: PracticeRemote = {
    pull: async () => (await guard('pull'), { stats: null, settings: null, atelier: null, history: [] }),
    pushStats: async () => guard('stats'),
    pushSettings: async () => guard('settings'),
    pushAtelier: async () => guard('atelier'),
    pushHistory: async () => guard('history'),
  };
  return { remote: r, calls, net };
}

describe('suppression du compte (013)', () => {
  beforeEach(() => reset());

  describe('AuthService.deleteAccount', () => {
    it('démo : succès local', async () => {
      expect(await new MockAuthService({ latencyMs: 0 }).deleteAccount()).toEqual({ ok: true });
    });

    it('démo hors ligne : échec « offline »', async () => {
      expect(await new MockAuthService({ latencyMs: 0, forceOffline: true }).deleteAccount()).toEqual({ ok: false, reason: 'offline' });
    });

    const supa = (rpc?: () => Promise<{ error: { message: string } | null }>) => {
      const auth = { signInWithOtp: jest.fn(), verifyOtp: jest.fn(), signOut: jest.fn(async () => ({ error: null })) };
      const service = new SupabaseAuthService(auth as unknown as OtpAuthClient, { deleteOwnAccount: rpc ?? null });
      return { auth, service };
    };

    it('Supabase : RPC delete_own_account puis fermeture locale de la session', async () => {
      const rpc = jest.fn(async () => ({ error: null }));
      const { auth, service } = supa(rpc);
      expect(await service.deleteAccount()).toEqual({ ok: true });
      expect(rpc).toHaveBeenCalledTimes(1);
      expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    });

    it.each([
      ['erreur réseau', async () => ({ error: { message: 'TypeError: Network request failed' } }), 'offline'],
      ['refus du service', async () => ({ error: { message: 'not authenticated', code: '42501' } }), 'failed'],
      ['exception', async () => Promise.reject(new Error('boom')), 'offline'],
    ] as const)('%s ⇒ échec, session conservée', async (_, rpc, reason) => {
      const { auth, service } = supa(rpc);
      expect(await service.deleteAccount()).toEqual({ ok: false, reason });
      expect(auth.signOut).not.toHaveBeenCalled();
    });

    it('sans RPC configurée ⇒ échec', async () => {
      expect(await supa().service.deleteAccount()).toEqual({ ok: false, reason: 'failed' });
    });
  });

  it('Store.clearAccount : session et profil effacés, thème conservé', async () => {
    await secureStore.setSession({ method: 'email', email: 'a@b.fr', token: 't', createdAt: TODAY });
    await secureStore.setProfile({ firstName: 'Alex', createdAt: TODAY });
    await secureStore.setThemeMode('dark');
    await secureStore.clearAccount();
    expect(await secureStore.getSession()).toBeNull();
    expect(await secureStore.getProfile()).toBeNull();
    expect(await secureStore.getThemeMode()).toBe('dark');
  });

  it('dépôt de l’appareil : les 7 domaines sont effacés', async () => {
    const repo = createLocalPractice({ prefix: 'prise' });
    await repo.setSettings({ durationSec: 60, level: 1 });
    await repo.setTopic({ index: 3, date: TODAY });
    await repo.addHistory({ date: TODAY, topic: 'S', score: 70, seed: 1 });
    await repo.setPrepSeen();
    await repo.reset();
    for (const k of PRACTICE_DOMAINS) expect(await get(practiceKey('prise', k))).toBeNull();
  });

  it('copie synchronisée : clés, file en attente et horodatage effacés ; plus aucune écriture ensuite', async () => {
    const { remote: r, calls, net } = remote();
    const repo = new SupabasePracticeRepository({ uid: 'u1', remote: r, device: localPractice, today: () => TODAY });
    await repo.getStats(TODAY);
    net.offline = true;
    await repo.setSettings({ durationSec: 180, level: 4 });
    const prefix = accountPrefix('u1');
    expect(await get(`${prefix}.dirty`)).not.toBeNull();
    expect(await get(`${prefix}.syncedAt`)).not.toBeNull();

    await repo.reset();
    for (const k of PRACTICE_DOMAINS) expect(await get(practiceKey(prefix, k))).toBeNull();
    expect(await get(`${prefix}.dirty`)).toBeNull();
    expect(await get(`${prefix}.syncedAt`)).toBeNull();

    net.offline = false;
    const before = calls.length;
    await repo.sync();
    expect(calls.length).toBe(before);
    expect(await get(`${prefix}.syncedAt`)).toBeNull();
  });

  it('dépôt de session : compte courant, appareil et dernier uid connu', async () => {
    const local = memoryPractice({ settings: { durationSec: 60, level: 2 } });
    const account = memoryPractice({ settings: { durationSec: 180, level: 5 } });
    await SecureStore.setItemAsync('prise.uid', 'u1');
    const practice = createSessionPractice({ local: local.practice, getUserId: async () => 'u1', forUser: () => account.practice });
    await practice.getSettings();
    await practice.reset();
    expect(account.state.resets).toBe(1);
    expect(local.state.resets).toBe(1);
    expect(await get('prise.uid')).toBeNull();
  });
});

describe('statut hors ligne (013)', () => {
  beforeEach(() => reset());

  it('échec de synchronisation ⇒ hors ligne ; succès suivant ⇒ en ligne', async () => {
    const { remote: r, net } = remote({ offline: true });
    const status = createSyncStatus();
    const seen: boolean[] = [];
    status.subscribe(() => seen.push(status.isOffline()));
    const repo = new SupabasePracticeRepository({ uid: 'u1', remote: r, device: localPractice, today: () => TODAY, status, timeoutMs: 10 });
    await repo.sync();
    expect(status.isOffline()).toBe(true);
    net.offline = false;
    await repo.sync();
    expect(status.isOffline()).toBe(false);
    expect(seen).toEqual([true, false]);
  });

  it('createSyncStatus : notifie seulement les changements ; retry délègue sans rejeter', async () => {
    const retry = jest.fn(() => Promise.reject(new Error('x')));
    const status = createSyncStatus(retry);
    const l = jest.fn();
    const off = status.subscribe(l);
    status.report(true);
    status.report(false);
    status.report(false);
    expect(l).toHaveBeenCalledTimes(1);
    off();
    status.report(true);
    expect(l).toHaveBeenCalledTimes(1);
    await expect(status.retry()).resolves.toBeUndefined();
    expect(retry).toHaveBeenCalled();
  });

  it('dépôt de session : sync() relance la synchronisation du compte courant', async () => {
    const sync = jest.fn(async () => undefined);
    const account = { ...memoryPractice().practice, sync };
    const practice = createSessionPractice({ local: memoryPractice().practice, getUserId: async () => 'u1', forUser: () => account });
    await practice.sync();
    expect(sync).toHaveBeenCalled();
  });
});

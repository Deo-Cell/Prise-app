import * as SecureStore from 'expo-secure-store';
import { createSessionPractice, supabaseUserId } from '../src/services/sessionPractice';
import { memoryPractice } from '../test-utils/memoryPractice';

const reset = (SecureStore as unknown as { __reset: () => void }).__reset;

describe('createSessionPractice (010)', () => {
  it('non connecté ⇒ appareil ; connecté ⇒ dépôt du compte, un par compte', async () => {
    const local = memoryPractice();
    const accounts: Record<string, ReturnType<typeof memoryPractice>> = {};
    const forUser = jest.fn((uid: string) => (accounts[uid] = memoryPractice()).practice);
    let uid: string | null = null;
    const practice = createSessionPractice({ local: local.practice, getUserId: async () => uid, forUser });

    await practice.setSettings({ durationSec: 60, level: 1 });
    expect(local.state.settings).toEqual({ durationSec: 60, level: 1 });

    uid = 'a';
    await practice.setSettings({ durationSec: 180, level: 5 });
    await practice.markDone('2026-10-30');
    expect(accounts.a.state.settings).toEqual({ durationSec: 180, level: 5 });
    expect(local.state.settings).toEqual({ durationSec: 60, level: 1 });

    uid = 'b';
    expect(await practice.getSettings()).toEqual({ durationSec: 120, level: 3 });
    uid = 'a';
    expect(await practice.getSettings()).toEqual({ durationSec: 180, level: 5 });
    expect(forUser).toHaveBeenCalledTimes(2);

    uid = null;
    expect(await practice.getSettings()).toEqual({ durationSec: 60, level: 1 });
  });

  it('utilisateur illisible ⇒ appareil', async () => {
    const local = memoryPractice();
    const forUser = jest.fn();
    const practice = createSessionPractice({ local: local.practice, getUserId: () => Promise.reject(new Error('x')), forUser });
    expect(await practice.getPrefs()).toEqual(local.state.prefs);
    expect(forUser).not.toHaveBeenCalled();
  });
});

describe('supabaseUserId (010)', () => {
  beforeEach(() => reset());

  const auth = (session: { user: { id: string } } | null, error: Error | null = null) =>
    ({ getSession: jest.fn(async () => ({ data: { session }, error })) }) as never;

  it('session ⇒ uid mémorisé ; erreur (hors ligne, jeton expiré) ⇒ dernier uid ; déconnecté ⇒ null', async () => {
    expect(await supabaseUserId(auth({ user: { id: 'u1' } }))()).toBe('u1');
    expect(await supabaseUserId(auth(null, new Error('fetch failed')))()).toBe('u1');
    expect(await supabaseUserId(auth(null))()).toBeNull();
    expect(await supabaseUserId(auth(null, new Error('fetch failed')))()).toBeNull();
  });
});

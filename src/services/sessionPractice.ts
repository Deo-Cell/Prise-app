import type { SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import type { PracticeRepository } from './practice';

type Options = {
  local: PracticeRepository;
  getUserId: () => Promise<string | null>;
  forUser: (uid: string) => PracticeRepository;
};

const METHODS = [
  'getSettings',
  'setSettings',
  'getPrefs',
  'setPrefs',
  'getTopic',
  'setTopic',
  'getStats',
  'getAtelier',
  'setAtelier',
  'getHistory',
  'addHistory',
  'markDone',
  'getPrepSeen',
  'setPrepSeen',
] as const satisfies readonly (keyof PracticeRepository)[];

const LAST_UID = 'prise.uid';

/** Dépôt de session : délégation + synchronisation à la demande (pastille « Hors ligne », 013). */
export type SessionPractice = PracticeRepository & { sync(): Promise<void> };

// Bascule transparente (010 FR-001/FR-002) : compte connecté ⇒ son dépôt (un par compte), sinon stockage de l'appareil.
export function createSessionPractice({ local, getUserId, forUser }: Options): SessionPractice {
  const accounts = new Map<string, PracticeRepository>();
  const target = async () => {
    const uid = await getUserId().catch(() => null);
    if (!uid) return local;
    let repo = accounts.get(uid);
    if (!repo) accounts.set(uid, (repo = forUser(uid)));
    return repo;
  };
  const delegate = (m: (typeof METHODS)[number]) =>
    async (...args: unknown[]) => {
      const repo = await target();
      return (repo[m] as (...a: unknown[]) => Promise<unknown>).apply(repo, args);
    };
  const methods = Object.fromEntries(METHODS.map((m) => [m, delegate(m)])) as unknown as PracticeRepository;
  return {
    ...methods,
    async sync() {
      const repo = (await target()) as PracticeRepository & { sync?: () => Promise<void> };
      await repo.sync?.();
    },
    // Suppression du compte (013 FR-005) : copie du compte, données de l'appareil et dernier uid connu.
    async reset() {
      const uid = await getUserId().catch(() => null);
      if (uid) {
        await (accounts.get(uid) ?? forUser(uid)).reset();
        accounts.delete(uid);
      }
      await local.reset();
      await SecureStore.deleteItemAsync(LAST_UID);
    },
  };
}

type SessionAuth = Pick<SupabaseClient['auth'], 'getSession'>;

// Utilisateur du service (010 R4) : session lue du stockage ; erreur (jeton expiré hors ligne) ⇒ dernier uid connu.
export function supabaseUserId(auth: SessionAuth): () => Promise<string | null> {
  return async () => {
    const { data, error } = await auth.getSession();
    const uid = data.session?.user.id ?? null;
    if (uid) {
      if ((await SecureStore.getItemAsync(LAST_UID)) !== uid) await SecureStore.setItemAsync(LAST_UID, uid);
      return uid;
    }
    if (error) return SecureStore.getItemAsync(LAST_UID);
    await SecureStore.deleteItemAsync(LAST_UID);
    return null;
  };
}

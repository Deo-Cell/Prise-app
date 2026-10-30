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

// Bascule transparente (010 FR-001/FR-002) : compte connecté ⇒ son dépôt (un par compte), sinon stockage de l'appareil.
export function createSessionPractice({ local, getUserId, forUser }: Options): PracticeRepository {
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
  return Object.fromEntries(METHODS.map((m) => [m, delegate(m)])) as unknown as PracticeRepository;
}

const LAST_UID = 'prise.uid';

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

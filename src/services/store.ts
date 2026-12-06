import * as SecureStore from 'expo-secure-store';

export type ThemeMode = 'system' | 'dark' | 'light';

export type Session = {
  method: 'biometric' | 'email';
  email?: string; // requis si method = 'email'
  token: string;
  createdAt: string;
};

export type LocalProfile = {
  firstName: string; // 1–40 caractères, trim
  createdAt: string;
};

export interface Store {
  getSession(): Promise<Session | null>;
  setSession(s: Session): Promise<void>;
  clearSession(): Promise<void>;
  /** Suppression du compte (013) : session et profil ; le thème reste (préférence d'appareil). */
  clearAccount(): Promise<void>;
  getProfile(): Promise<LocalProfile | null>;
  setProfile(p: LocalProfile): Promise<void>;
  getThemeMode(): Promise<ThemeMode>;
  setThemeMode(m: ThemeMode): Promise<void>;
}

const KEYS = { session: 'prise.session', profile: 'prise.profile', theme: 'prise.theme' } as const;

async function read<T>(key: string): Promise<T | null> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

const write = (key: string, value: unknown) => SecureStore.setItemAsync(key, JSON.stringify(value));

export const normalizeFirstName = (name: string) => name.trim().slice(0, 40);

export const secureStore: Store = {
  getSession: async () => {
    const s = await read<Session>(KEYS.session);
    if (!s || !s.token || (s.method === 'email' && !s.email)) return null;
    return s;
  },
  setSession: (s) => write(KEYS.session, s),
  clearSession: () => SecureStore.deleteItemAsync(KEYS.session),
  clearAccount: async () => {
    await SecureStore.deleteItemAsync(KEYS.session);
    await SecureStore.deleteItemAsync(KEYS.profile);
  },
  getProfile: async () => {
    const p = await read<LocalProfile>(KEYS.profile);
    return p && normalizeFirstName(p.firstName) ? p : null;
  },
  setProfile: (p) => write(KEYS.profile, { ...p, firstName: normalizeFirstName(p.firstName) }),
  getThemeMode: async () => {
    const m = await read<ThemeMode>(KEYS.theme);
    return m === 'dark' || m === 'light' ? m : 'system';
  },
  setThemeMode: (m) => write(KEYS.theme, m),
};

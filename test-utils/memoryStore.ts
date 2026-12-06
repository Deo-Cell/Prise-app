import type { LocalProfile, Session, Store, ThemeMode } from '../src/services/store';

export function memoryStore(init: { session?: Session | null; profile?: LocalProfile | null; theme?: ThemeMode } = {}) {
  const state = { session: init.session ?? null, profile: init.profile ?? null, theme: init.theme ?? 'dark' };
  const store: Store = {
    getSession: async () => state.session,
    setSession: async (s) => void (state.session = s),
    clearSession: async () => void (state.session = null),
    clearAccount: async () => {
      state.session = null;
      state.profile = null;
    },
    getProfile: async () => state.profile,
    setProfile: async (p) => void (state.profile = p),
    getThemeMode: async () => state.theme,
    setThemeMode: async (m) => void (state.theme = m),
  };
  return { store, state };
}

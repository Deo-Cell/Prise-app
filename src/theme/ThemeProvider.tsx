import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Appearance, AppState, type ColorSchemeName } from 'react-native';
import { secureStore, type Store, type ThemeMode } from '../services/store';
import { dark, light, motion, radius, size, space, type, type Theme } from './theme';

type Ctx = { theme: Theme; mode: ThemeMode; setMode: (m: ThemeMode) => Promise<void> };

const ThemeContext = createContext<Ctx | null>(null);

export function ThemeProvider({ children, store = secureStore }: { children: ReactNode; store?: Store }) {
  // Apparence iOS suivie en direct (D3) : listener + relecture au retour au premier plan.
  const [system, setSystem] = useState<ColorSchemeName | null>(() => Appearance.getColorScheme());

  useEffect(() => {
    const appearance = Appearance.addChangeListener(({ colorScheme }) => setSystem(colorScheme));
    const appState = AppState.addEventListener('change', (s) => {
      if (s === 'active') setSystem(Appearance.getColorScheme());
    });
    return () => {
      appearance.remove();
      appState.remove();
    };
  }, []);
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    let alive = true;
    store.getThemeMode().then((m) => alive && setModeState(m));
    return () => {
      alive = false;
    };
  }, [store]);

  const setMode = useCallback(
    async (m: ThemeMode) => {
      setModeState(m);
      await store.setThemeMode(m);
    },
    [store],
  );

  const scheme: Theme['scheme'] = mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;

  // Éléments natifs (fond des feuilles, clavier, verre, barre d'onglets) : ils suivent l'apparence d'iOS, pas le choix
  // de l'app. Un thème forcé est donc répercuté sur le système ; « Système » rend la main ('unspecified').
  useEffect(() => {
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }, [mode]);

  const value = useMemo<Ctx>(
    () => ({
      theme: { ...(scheme === 'dark' ? dark : light), scheme, space, radius, type, motion, size },
      mode,
      setMode,
    }),
    [scheme, mode, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useThemeContext() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('ThemeProvider manquant');
  return ctx;
}

export const useTheme = () => useThemeContext().theme;

export function useThemePreference() {
  const { mode, setMode } = useThemeContext();
  return { mode, setMode };
}

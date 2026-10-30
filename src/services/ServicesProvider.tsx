import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { demoAnalyzer, type SpeechAnalyzer } from './analyzer';
import type { AuthService } from './auth';
import { isSupabaseConfigured, selectAuthService, supabaseEnv } from './authSelection';
import { localBiometric, type BiometricAuth } from './biometric';
import { useMicLevel, type MicLevel } from './mic';
import { MockNameRecognizer, type NameRecognizer } from './nameRecognizer';
import { localPractice, type PracticeRepository } from './practice';
import { secureStore, type Store } from './store';

export type Services = {
  store: Store;
  auth: AuthService;
  biometric: BiometricAuth;
  mic: MicLevel;
  nameRecognizer: NameRecognizer;
  practice: PracticeRepository;
  analyzer: SpeechAnalyzer;
};

const ServicesContext = createContext<Services | null>(null);

// Une seule instance pour toute l'app ; le client Supabase n'est chargé que si les identifiants existent.
let defaultAuth: AuthService | null = null;
function getDefaultAuth() {
  defaultAuth ??= selectAuthService(supabaseEnv, () => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { supabase } = require('./supabase') as typeof import('./supabase');
    const { SupabaseAuthService } = require('./supabaseAuth') as typeof import('./supabaseAuth');
    /* eslint-enable @typescript-eslint/no-require-imports */
    return new SupabaseAuthService(supabase.auth);
  });
  return defaultAuth;
}

// Pratique (010) : compte Supabase connecté ⇒ SupabasePracticeRepository (local d'abord), sinon appareil.
let defaultPractice: PracticeRepository | null = null;
function getDefaultPractice() {
  if (!isSupabaseConfigured) return localPractice;
  defaultPractice ??= (() => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { supabase } = require('./supabase') as typeof import('./supabase');
    const { supabaseRemote } = require('./practiceRemote') as typeof import('./practiceRemote');
    const { SupabasePracticeRepository } = require('./syncedPractice') as typeof import('./syncedPractice');
    const { createSessionPractice, supabaseUserId } = require('./sessionPractice') as typeof import('./sessionPractice');
    /* eslint-enable @typescript-eslint/no-require-imports */
    const remote = supabaseRemote(supabase);
    return createSessionPractice({
      local: localPractice,
      getUserId: supabaseUserId(supabase.auth),
      forUser: (uid) => new SupabasePracticeRepository({ uid, remote, device: localPractice }),
    });
  })();
  return defaultPractice;
}

// Rafraîchissement de session Supabase seulement au premier plan (recommandation Supabase pour React Native).
function useSupabaseAutoRefresh(active: boolean) {
  useEffect(() => {
    if (!active) return;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { supabase } = require('./supabase') as typeof import('./supabase');
    supabase.auth.startAutoRefresh();
    const sub = AppState.addEventListener('change', (s) =>
      s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh(),
    );
    return () => {
      sub.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, [active]);
}

// Points d'extension : les implémentations simulées se remplacent ici sans toucher aux écrans.
export function ServicesProvider({ children, overrides }: { children: ReactNode; overrides?: Partial<Services> }) {
  const mic = useMicLevel();
  useSupabaseAutoRefresh(isSupabaseConfigured && !overrides?.auth);
  const value = useMemo<Services>(
    () => ({
      store: secureStore,
      auth: getDefaultAuth(),
      biometric: localBiometric,
      mic,
      nameRecognizer: new MockNameRecognizer(),
      practice: getDefaultPractice(),
      analyzer: demoAnalyzer,
      ...overrides,
    }),
    [mic, overrides],
  );
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('ServicesProvider manquant');
  return ctx;
}

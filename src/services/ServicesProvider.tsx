import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { AppState } from 'react-native';
import type { SpeechAnalyzer } from './analyzer';
import type { AuthService } from './auth';
import { isSupabaseConfigured, selectAuthService, supabaseEnv } from './authSelection';
import { localBiometric, type BiometricAuth } from './biometric';
import { useMicLevel, type MicLevel } from './mic';
import type { NameRecognizer } from './nameRecognizer';
import { localPractice, type PracticeRepository } from './practice';
import { groqEnv, loadGroq } from './groqConfig';
import { loadSpeechEngine } from './speechEngine';
import { selectSpeechServices, type SpeechServices } from './speechSelection';
import { secureStore, type Store } from './store';
import { createSyncStatus, onlineStatus, type SyncStatus } from './syncStatus';

export type Services = {
  store: Store;
  auth: AuthService;
  biometric: BiometricAuth;
  mic: MicLevel;
  nameRecognizer: NameRecognizer;
  practice: PracticeRepository;
  analyzer: SpeechAnalyzer;
  /** Statut de synchronisation du compte (013) : pastille « Hors ligne ». */
  sync: SyncStatus;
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
    return new SupabaseAuthService(supabase.auth, { deleteOwnAccount: () => supabase.rpc('delete_own_account') });
  });
  return defaultAuth;
}

// Jeton de session Supabase pour le proxy Groq (013) ; null sans service ou sans session.
async function supabaseAccessToken() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { supabase } = require('./supabase') as typeof import('./supabase');
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

// Voix (011) : moteur du système s'il est disponible, sinon démonstration ; une instance pour toute l'app.
let speech: SpeechServices | null = null;
const getSpeech = () =>
  (speech ??= selectSpeechServices(loadSpeechEngine(), loadGroq(groqEnv, isSupabaseConfigured ? supabaseAccessToken : undefined)));

// Pratique (010) : compte Supabase connecté ⇒ SupabasePracticeRepository (local d'abord), sinon appareil.
// Statut hors ligne (013) partagé par les dépôts de compte ; relance = synchronisation du compte courant.
let defaultData: { practice: PracticeRepository; sync: SyncStatus } | null = null;
function getDefaultData() {
  if (!isSupabaseConfigured) return { practice: localPractice, sync: onlineStatus };
  defaultData ??= (() => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { supabase } = require('./supabase') as typeof import('./supabase');
    const { supabaseRemote } = require('./practiceRemote') as typeof import('./practiceRemote');
    const { SupabasePracticeRepository } = require('./syncedPractice') as typeof import('./syncedPractice');
    const { createSessionPractice, supabaseUserId } = require('./sessionPractice') as typeof import('./sessionPractice');
    /* eslint-enable @typescript-eslint/no-require-imports */
    const remote = supabaseRemote(supabase);
    const sync = createSyncStatus(() => practice.sync());
    const practice = createSessionPractice({
      local: localPractice,
      getUserId: supabaseUserId(supabase.auth),
      forUser: (uid) => new SupabasePracticeRepository({ uid, remote, device: localPractice, status: sync }),
    });
    return { practice, sync };
  })();
  return defaultData;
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
      ...getDefaultData(),
      ...getSpeech(),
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

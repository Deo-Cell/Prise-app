import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { DEFAULT_PREFS } from '../services/practice';
import { useServices } from '../services/ServicesProvider';
import { routes } from './handoff';
import type { RootPhase } from './rootScreens';
import { SessionActionsProvider, type SessionActions } from './session';
import type { PriseParams } from './types';

export type RootState = {
  phase: RootPhase;
  signedIn: boolean;
  afterSplash: () => void;
  afterGate: (ok: boolean) => void;
  toApp: () => void;
};

const RootStateContext = createContext<RootState | null>(null);

// boot → splash → (verrou) → Seuil | onglets ⇄ Prise / Profil (004 R3) ; actions de session (déconnexion, suppression, Prise).
export function RootStateProvider({ children }: { children: ReactNode }) {
  const { store, practice, biometric, auth } = useServices();
  const router = useRouter();
  const [phase, setPhase] = useState<RootPhase>('boot');
  const [signedIn, setSignedIn] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    let alive = true;
    // Lecture tolérante (013) : une erreur de stockage ne bloque jamais le démarrage (Seuil ou onglets, sans verrou).
    Promise.all([
      store.getSession().catch(() => null),
      store.getProfile().catch(() => null),
      practice.getPrefs().catch(() => DEFAULT_PREFS),
      biometric.isAvailable().catch(() => false),
    ]).then(([session, profile, prefs, bio]) => {
      if (!alive) return;
      setSignedIn(!!session && !!profile);
      setLocked(prefs.faceIdLock && bio);
      setPhase('splash');
    });
    return () => {
      alive = false;
    };
  }, [store, practice, biometric]);

  const afterSplash = useCallback(() => setPhase(signedIn && locked ? 'gate' : 'ready'), [signedIn, locked]);
  const afterGate = useCallback((ok: boolean) => {
    if (!ok) setSignedIn(false);
    setPhase('ready');
  }, []);
  const toApp = useCallback(() => setSignedIn(true), []);

  const signOut = useCallback(async () => {
    await auth.signOut().catch(() => undefined);
    await store.clearSession();
    setSignedIn(false);
  }, [store, auth]);

  // Suppression du compte (013 FR-005) : serveur d'abord ; succès ⇒ purge (uid encore connu), session fermée, Seuil.
  const deleteAccount = useCallback(async () => {
    const res = await auth.deleteAccount().catch(() => ({ ok: false, reason: 'failed' }) as const);
    if (!res.ok) return res;
    await practice.reset().catch(() => undefined);
    await auth.signOut().catch(() => undefined);
    await store.clearAccount();
    setSignedIn(false);
    return res;
  }, [store, auth, practice]);

  const actions = useMemo<SessionActions>(
    () => ({ signOut, deleteAccount, startPrise: (p: PriseParams) => router.push(routes.prise(p)) }),
    [signOut, deleteAccount, router],
  );
  const state = useMemo<RootState>(
    () => ({ phase, signedIn, afterSplash, afterGate, toApp }),
    [phase, signedIn, afterSplash, afterGate, toApp],
  );

  return (
    <RootStateContext.Provider value={state}>
      <SessionActionsProvider value={actions}>{children}</SessionActionsProvider>
    </RootStateContext.Provider>
  );
}

export function useRootState(): RootState {
  const ctx = useContext(RootStateContext);
  if (!ctx) throw new Error('useRootState hors de RootStateProvider');
  return ctx;
}

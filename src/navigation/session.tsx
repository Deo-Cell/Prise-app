import { createContext, useContext, type ReactNode } from 'react';
import type { DeleteResult } from '../services/auth';
import type { PriseParams } from './types';

export type SessionActions = {
  signOut: () => Promise<void>;
  /** Suppression définitive du compte (013) : succès ⇒ purge locale puis Seuil. */
  deleteAccount: () => Promise<DeleteResult>;
  startPrise: (p: PriseParams) => void;
};

const SessionContext = createContext<SessionActions | null>(null);

export function SessionActionsProvider({ value, children }: { value: SessionActions; children: ReactNode }) {
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSessionActions(): SessionActions {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSessionActions hors de SessionActionsProvider');
  return ctx;
}

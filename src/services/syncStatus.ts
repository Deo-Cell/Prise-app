import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

// Statut de synchronisation du compte (013 FR-009) : hors ligne = dernière passe échouée.
export interface SyncStatus {
  isOffline(): boolean;
  subscribe(listener: () => void): () => void;
  report(ok: boolean): void;
  retry(): Promise<void>;
}

export const SYNC_RETRY_MS = 20_000;

export function createSyncStatus(retry: () => Promise<void> = async () => undefined): SyncStatus {
  let offline = false;
  const listeners = new Set<() => void>();
  return {
    isOffline: () => offline,
    subscribe(l) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    report(ok) {
      if (offline === !ok) return;
      offline = !ok;
      listeners.forEach((l) => l());
    },
    retry: () => retry().catch(() => undefined),
  };
}

/** Mode démo / appareil seul : jamais hors ligne. */
export const onlineStatus: SyncStatus = {
  isOffline: () => false,
  subscribe: () => () => undefined,
  report: () => undefined,
  retry: async () => undefined,
};

/** Pastille « Hors ligne » : relance au premier plan et toutes les 20 s tant que la synchronisation échoue. */
export function useOffline(status: SyncStatus, retryMs = SYNC_RETRY_MS): boolean {
  const offline = useSyncExternalStore(status.subscribe, status.isOffline, status.isOffline);
  useEffect(() => {
    if (!offline) return;
    const timer = setInterval(() => void status.retry(), retryMs);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void status.retry());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [offline, status, retryMs]);
  return offline;
}

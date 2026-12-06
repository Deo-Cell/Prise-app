import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export type LoadStatus = 'loading' | 'error' | 'ready';
export type LoadState<T> = { status: LoadStatus; data: T | null; reload: () => void };

// Chargement d'un écran de données (013 FR-006/FR-008) : « loading » seulement avant la première lecture,
// relecture silencieuse à chaque focus (pas de clignotement), « error » ⇒ « Réessayer » repasse en chargement.
export function useLoad<T>(load: () => Promise<T>): LoadState<T> {
  const [state, setState] = useState<{ status: LoadStatus; data: T | null }>({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);
  const current = useRef(0);

  useFocusEffect(
    useCallback(() => {
      const id = ++current.current;
      load().then(
        (data) => id === current.current && setState({ status: 'ready', data }),
        () => id === current.current && setState((s) => (s.data === null ? { status: 'error', data: null } : s)),
      );
      return () => {
        current.current++;
      };
    }, [load, attempt]),
  );

  const reload = useCallback(() => {
    setState({ status: 'loading', data: null });
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, reload };
}

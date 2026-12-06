import { useMemo } from 'react';
import { useLocalSearchParams, type Href } from 'expo-router';
import type { Word } from '../features/prise/analysis';
import type { Coach } from '../features/prise/coach';
import type { PriseState } from './priseFinish';
import type { PriseParams, RetourParams } from './types';

// Passage de données entre écrans (014 R3) : les paramètres d'une route sont des chaînes d'URL ;
// les objets (résultat d'analyse, mots, coach) restent en mémoire, l'adresse ne porte qu'une clé `?k=`.
const MAX = 50;
const store = new Map<string, unknown>();
let seq = 0;

export function handoff(value: unknown): string {
  const k = `h${++seq}`;
  store.set(k, value);
  while (store.size > MAX) store.delete(store.keys().next().value as string);
  return k;
}

export function received<T>(k: string | string[] | undefined): T | null {
  const key = Array.isArray(k) ? k[0] : k;
  return key && store.has(key) ? (store.get(key) as T) : null;
}

/** Données de la route courante ; null si l'adresse est ouverte à froid (⇒ retour à Aujourd'hui). */
export function useHandoff<T>(): T | null {
  const { k } = useLocalSearchParams<{ k?: string }>();
  return useMemo(() => received<T>(k), [k]);
}

const to = (pathname: string, value: unknown): Href => ({ pathname, params: { k: handoff(value) } }) as Href;

/** Liens typés des écrans de la pile racine. */
export const routes = {
  prise: (p: PriseParams) => to('/prise', p),
  priseError: (s: PriseState) => to('/prise-error', s),
  retour: (r: RetourParams) => to('/retour', r),
  prep: (from: PriseParams) => to('/prep', { from }),
  transcript: (words: Word[]) => to('/transcript', { words }),
  coach: (coach: Coach) => to('/coach', { coach }),
  profile: '/profile' as Href,
  today: '/' as Href,
};

// Mémoire de l'Atelier — 3 dernières prises (DESIGN.md §6). Logique pure.

// date locale YYYY-MM-DD ; id, durée parlée (s) et tics : prises réelles (010), absents de la Mémoire démo.
export type PastPrise = { id?: string; date: string; topic: string; score: number; seed: number; durationSec?: number; tics?: number };

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

const parse = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const DAY_MS = 86_400_000;

// « Aujourd’hui », « Hier », sinon « 24 oct. ».
export function shortDate(date: string, today: string): string {
  const days = Math.round((parse(today).getTime() - parse(date).getTime()) / DAY_MS);
  if (days === 0) return 'Aujourd’hui';
  if (days === 1) return 'Hier';
  const d = parse(date);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

// Mini-signature d'onde — port exact de `sig` du prototype : déterministe pour une graine donnée.
export function signature(seed: number, n = 28, max = 13): number[] {
  return Array.from({ length: n }, (_, i) => Math.round(3 + Math.abs(Math.sin(i * 0.9 + seed) * Math.sin(i * 0.37 + seed * 2)) * max));
}

export const latest = (history: readonly PastPrise[], n = 3) =>
  [...history].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, n);

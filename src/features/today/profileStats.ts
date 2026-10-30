import { addDays } from '../../services/practice';

// Dalles, semaine et Sceau de la feuille Profil (DESIGN.md §5.5) — fonctions pures.
const NBSP = ' ';
const MINUS = '−';
const INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;

export const formatStreak = (days: number) => `${days}${NBSP}j`;

// Minutes fractionnaires (010 : durées parlées cumulées) arrondies à la minute inférieure.
export function formatAnalysed(minutes: number) {
  const m = Math.floor(minutes);
  return `${Math.floor(m / 60)}${NBSP}h${NBSP}${String(m % 60).padStart(2, '0')}`;
}

export function formatTics(pct: number | null) {
  if (pct == null) return '—';
  const sign = pct < 0 ? MINUS : pct > 0 ? '+' : '';
  return `${sign}${Math.abs(pct)}${NBSP}%`;
}

/** Lundi → dimanche de la semaine de `today`. */
export function weekDots(doneDates: readonly string[], today: string) {
  const [y, m, d] = today.split('-').map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7; // lundi = 0
  const monday = addDays(today, -weekday);
  return INITIALS.map((initial, i) => {
    const date = addDays(monday, i);
    return { date, initial, done: doneDates.includes(date) };
  });
}

export const isTodayDone = (doneDates: readonly string[], today: string) => doneDates.includes(today);

export const sealProgress = (todayDone: boolean) => (todayDone ? 1 : 0.72);

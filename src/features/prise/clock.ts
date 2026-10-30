// Chronomètre et points PREP de la Prise (DESIGN.md §5.2, prototype `fmt` / `liveDots`). Logique pure.

/** Seuils de présence des 4 temps PREP, en fraction de la durée prévue (prototype `segs[].need`). */
export const PREP_NEED = [0.1, 0.33, 0.62, 0.92] as const;
/** Les points de la Prise s'allument un peu avant le seuil (prototype `need − .04`). */
export const PREP_LIVE_LEAD = 0.04;
export const PREP_LETTERS = ['P', 'R', 'E', 'P'] as const;

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const EPS = 1e-9; // 0,1 − 0,04 ≠ 0,06 en virgule flottante

export const liveDots = (elapsedSec: number, durationSec: number): boolean[] =>
  PREP_NEED.map((need) => durationSec > 0 && elapsedSec / durationSec + EPS >= need - PREP_LIVE_LEAD);

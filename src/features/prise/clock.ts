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

/** Dernières secondes signalées (012 US1) : son, Impact, chrono magenta. */
export const FINAL_SEC = 10;

/** Dans les 10 dernières secondes (durée > 10 s uniquement). */
export const inFinal = (elapsedSec: number, durationSec: number) =>
  durationSec > FINAL_SEC && durationSec - elapsedSec <= FINAL_SEC && elapsedSec < durationSec;

/** Le restant vient de franchir 10 s entre deux relevés : signal à émettre. */
export const crossesFinal = (prevSec: number, nextSec: number, durationSec: number) =>
  !inFinal(prevSec, durationSec) && durationSec - prevSec > FINAL_SEC && inFinal(nextSec, durationSec);

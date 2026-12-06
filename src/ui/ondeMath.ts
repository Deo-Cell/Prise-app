// Calculs purs de l'Onde — DESIGN.md §5.1. Utilisables depuis un worklet.

export const SILENCE = 0.05;
export const SMOOTHING = 0.14;

export function clamp01(x: number) {
  'worklet';
  return Math.min(1, Math.max(0, x));
}

/** dBFS (−60…0) → niveau 0–1 */
export function dbToLevel(db: number) {
  'worklet';
  return clamp01((db + 60) / 60);
}

/** amp += (target − amp) × 0.14 ; sous 0,05 la cible devient 0 (le silence fige l'orbe). */
export function smooth(amp: number, target: number) {
  'worklet';
  const goal = target < SILENCE ? 0 : target;
  return amp + (goal - amp) * SMOOTHING;
}

/** Respiration ambiante : sinus 1,25 rad/s ramené à 0–1. */
export function breath(tSec: number) {
  'worklet';
  return (Math.sin(1.25 * tSec) + 1) / 2;
}

/** Pulsation douce pendant l'analyse (012 FR-006) : niveau 0,12–0,30, sinus 2,2 rad/s. */
export function pulse(tSec: number) {
  'worklet';
  return 0.12 + 0.18 * ((Math.sin(2.2 * tSec) + 1) / 2);
}

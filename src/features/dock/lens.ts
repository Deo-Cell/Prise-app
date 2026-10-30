import { size } from '../../theme/theme';

// Lentille de verre du Dock (003 research R5) — fonctions pures, utilisables en worklet.

export function clampLens(x: number, tabW: number) {
  'worklet';
  return Math.min(tabW, Math.max(0, x));
}

export function snapIndex(x: number, tabW: number): 0 | 1 {
  'worklet';
  return x >= tabW / 2 ? 1 : 0;
}

/** Étirement selon la vitesse horizontale, borné à +25 % ; nul avec « Réduire les animations ». */
export function lensStretch(velocityX: number, reduced: boolean) {
  'worklet';
  if (reduced) return 0;
  return Math.min(size.lensStretchMax, Math.abs(velocityX) / size.lensVelocity);
}

export function lensTransform(stretch: number, lift: number) {
  'worklet';
  return {
    scaleX: 1 + stretch,
    scaleY: 1 - stretch * size.lensSquash,
    scale: 1 + lift * size.lensLift,
  };
}

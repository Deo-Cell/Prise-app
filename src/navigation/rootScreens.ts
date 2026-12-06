import type { RootRoute } from './types';

export type RootPhase = 'boot' | 'splash' | 'gate' | 'ready';

/** Écrans de l'application connectée : onglets et écrans ouverts par-dessus. */
export const SIGNED_IN_ROUTES: readonly RootRoute[] = ['(tabs)', 'prise', 'prise-error', 'retour', 'prep', 'transcript', 'coach', 'profile'];

// Écrans accessibles par phase : un groupe remplace l'autre, aucun retour vers un écran interdit (spec FR-015, FR-016 ; 014 gardes).
export function rootScreens({ phase, signedIn }: { phase: RootPhase; signedIn: boolean }): readonly RootRoute[] {
  if (phase === 'boot') return [];
  if (phase === 'splash') return ['splash'];
  if (phase === 'gate') return ['gate'];
  return signedIn ? SIGNED_IN_ROUTES : ['seuil'];
}

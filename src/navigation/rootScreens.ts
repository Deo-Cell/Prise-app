import type { RootStackParamList } from './types';

export type RootPhase = 'boot' | 'splash' | 'gate' | 'ready';

type RootRoute = keyof RootStackParamList;

// Écrans montés par phase : un groupe remplace l'autre, aucun retour vers un écran interdit (spec FR-015, FR-016).
export function rootScreens({ phase, signedIn }: { phase: RootPhase; signedIn: boolean }): readonly RootRoute[] {
  if (phase === 'boot') return [];
  if (phase === 'splash') return ['Splash'];
  if (phase === 'gate') return ['Gate'];
  return signedIn ? ['Tabs', 'Prise', 'Retour', 'Prep', 'Transcript', 'Profile'] : ['Seuil'];
}

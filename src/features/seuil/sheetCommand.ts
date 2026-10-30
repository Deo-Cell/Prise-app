import type { SeuilStep } from './seuilMachine';

export const sheetStep = (step: SeuilStep) => step === 'email' || step === 'code';

// Synchronise la feuille système du Seuil avec la machine d'états (research R4).
export function sheetCommand(step: SeuilStep, open: boolean): 'open' | 'close' | null {
  if (sheetStep(step) && !open) return 'open';
  if (!sheetStep(step) && open) return 'close';
  return null;
}

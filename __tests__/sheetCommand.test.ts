import { sheetCommand } from '../src/features/seuil/sheetCommand';
import type { SeuilStep } from '../src/features/seuil/seuilMachine';

describe('sheetCommand', () => {
  it.each<SeuilStep>(['email', 'code'])('%s et feuille fermée ⇒ open', (step) => {
    expect(sheetCommand(step, false)).toBe('open');
    expect(sheetCommand(step, true)).toBeNull();
  });

  it.each<SeuilStep>(['welcome', 'ask', 'listening', 'hello', 'biometric', 'biometricOk', 'done'])(
    '%s et feuille ouverte ⇒ close',
    (step) => {
      expect(sheetCommand(step, true)).toBe('close');
      expect(sheetCommand(step, false)).toBeNull();
    },
  );
});

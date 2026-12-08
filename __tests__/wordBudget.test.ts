import { countWords, visibleWords, type CopyContext } from '../src/features/seuil/copy';

// Constitution I : ≤ 12 mots visibles par écran (logo « prise » inclus).
const LONG_NAME = 'Maximiliennes'; // 13+ caractères

const cases: [string, CopyContext][] = [
  ['welcome', { step: 'welcome' }],
  ['ask', { step: 'ask' }],
  ['ask micDenied', { step: 'ask', micDenied: true }],
  ['listening', { step: 'listening' }],
  ['hello', { step: 'hello', firstName: LONG_NAME }],
  ['hello noBiometric', { step: 'hello', firstName: LONG_NAME, noBiometric: true }],
  ['biometric', { step: 'biometric', firstName: LONG_NAME }],
  ['biometricOk', { step: 'biometricOk', firstName: LONG_NAME }],
  ['email', { step: 'email', firstName: LONG_NAME }],
  ['code + renvoyer', { step: 'code', firstName: LONG_NAME, canResend: true }],
];

describe('budget de mots du Seuil', () => {
  it('compte les mots en ignorant la ponctuation', () => {
    expect(countWords(['Quel est votre prénom ?'])).toBe(4);
    expect(countWords(['Utiliser un e-mail', 'J’écoute…'])).toBe(4);
  });

  it.each(cases)('%s ≤ 12 mots', (_, ctx) => {
    expect(countWords(visibleWords(ctx))).toBeLessThanOrEqual(12);
  });

  it('hello affiche exactement 11 mots avec Face ID (dont « Réessayer »)', () => {
    expect(countWords(visibleWords({ step: 'hello', firstName: 'Alex' }))).toBe(11);
  });
});

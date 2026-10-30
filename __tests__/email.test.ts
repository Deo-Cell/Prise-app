import { isValidEmail } from '../src/features/seuil/email';

describe('isValidEmail', () => {
  it.each([
    ['a@b', false],
    ['a@b.c', false],
    ['nom@exemple', false],
    ['nom @exemple.fr', false],
    ['nom@exemple.fr', true],
    ['  nom@exemple.fr  ', true],
  ])('%s → %s', (input, expected) => expect(isValidEmail(input)).toBe(expected));
});

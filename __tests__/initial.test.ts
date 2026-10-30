import { initialOf } from '../src/features/today/initial';

describe('initialOf', () => {
  it.each([
    ['Alex', 'A'],
    ['alex', 'A'],
    ['élodie', 'É'],
    ['  Deo', 'D'],
    ['Ève-Marie', 'È'],
    ['émile', 'É'], // é décomposé : graphème entier
    ['🦊 Renard', '🦊'],
  ])('%s ⇒ %s', (name, expected) => expect(initialOf(name)).toBe(expected));

  it.each([null, undefined, '', '   '])('%p ⇒ vide', (name) => expect(initialOf(name)).toBe(''));
});

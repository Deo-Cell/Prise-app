import { extractFirstName } from '../src/features/seuil/firstName';

describe('extractFirstName (011 FR-003)', () => {
  it.each([
    ['Déogratias', 'Déogratias'],
    ['Je m’appelle Déogratias', 'Déogratias'],
    ["je m'appelle camille.", 'Camille'],
    ['Moi c’est Camille', 'Camille'],
    ['Mon prénom est Inès', 'Inès'],
    ['Mon prénom c’est Inès', 'Inès'],
    ['C’est Léa', 'Léa'],
    ['Bonjour, je suis Hugo', 'Hugo'],
    ['Euh… je m’appelle Zoé', 'Zoé'],
    ['jean-pierre', 'Jean-Pierre'],
    ['Marie Dupont', 'Marie'],
    ['Ben', 'Ben'],
  ])('« %s » ⇒ %s', (said, name) => {
    expect(extractFirstName(said)).toBe(name);
  });

  it.each(['', 'Je m’appelle', 'euh', '42', 'Bonjour'])('« %s » ⇒ rien d’exploitable', (said) => {
    expect(extractFirstName(said)).toBeNull();
  });

  it('40 caractères au plus', () => {
    expect(extractFirstName('a'.repeat(60))).toHaveLength(40);
  });
});

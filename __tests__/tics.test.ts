import { markTics, normalizeWord, TIC_PHRASES } from '../src/features/prise/tics';

const tokens = (text: string) => text.split(' ').map((w, i) => ({ text: w, start: i, end: i + 0.8 }));

describe('tics réels (011 FR-009)', () => {
  it('normalisation : casse, apostrophe typographique, ponctuation', () => {
    expect(normalizeWord('Voilà,')).toBe('voilà');
    expect(normalizeWord('D’un')).toBe("d'un");
  });

  it('expression de plusieurs mots : un seul mot, un seul tic, horodatage fusionné', () => {
    const out = markTics(tokens('Du coup, euh je pense en fait que voilà.'));
    expect(out.map((w) => [w.text, w.tic])).toEqual([
      ['Du coup,', true],
      ['euh', true],
      ['je', false],
      ['pense', false],
      ['en fait', true],
      ['que', false],
      ['voilà.', true],
    ]);
    expect(out[0]).toMatchObject({ start: 0, end: 1.8 });
  });

  it('la plus longue d’abord : « on va dire », « je veux dire »', () => {
    expect(markTics(tokens('on va dire que je veux dire bref')).filter((w) => w.tic).map((w) => w.text)).toEqual([
      'on va dire',
      'je veux dire',
      'bref',
    ]);
  });

  it('« genre de » n’est pas un tic ; « genre » seul l’est', () => {
    expect(markTics(tokens('ce genre de livre')).some((w) => w.tic)).toBe(false);
    expect(markTics(tokens('ce genre d’histoire')).some((w) => w.tic)).toBe(false);
    expect(markTics(tokens('c’était genre énorme')).filter((w) => w.tic).map((w) => w.text)).toEqual(['genre']);
  });

  it('hésitations allongées', () => {
    expect(markTics(tokens('euhh heuu hmm')).every((w) => w.tic)).toBe(true);
  });

  it('liste conforme à la spec', () => {
    expect(TIC_PHRASES).toEqual(
      expect.arrayContaining(['euh', 'du coup', 'en fait', 'genre', 'voilà', 'tu vois', 'tu sais', 'en gros', 'on va dire', 'je veux dire']),
    );
  });
});

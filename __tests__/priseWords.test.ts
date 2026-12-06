import { declicOf, type PrepPart } from '../src/features/prise/analysis';
import { DECLIC_MAX_WORDS, fitsDeclic } from '../src/features/prise/coach';
import { COACH_RAW } from '../test-utils/coachFixture';
import { PRISE_COPY } from '../src/screens/PriseScreen';
import { RETOUR_COPY } from '../src/screens/RetourScreen';

// Constitution I (008 FR-019) : mots lexicaux ; nombres, chronos, lettres P R E P, « → » et « ? » sont des glyphes.
const words = (texts: string[]) =>
  texts
    .join(' ')
    .split(/\s+/)
    .filter((w) => /\p{L}.*\p{L}/u.test(w)).length;

const parts = (present: boolean[]): PrepPart[] =>
  (['Point', 'Raison', 'Exemple', 'Point final'] as const).map((name, i) => ({
    letter: (['P', 'R', 'E', 'P'] as const)[i],
    name,
    first: 0,
    last: 0,
    present: present[i],
    strength: 1,
  }));

const DECLICS = [
  declicOf(parts([true, true, true, false]), 0),
  declicOf(parts([false, false, false, false]), 0),
  declicOf(parts([true, true, true, true]), 3),
  declicOf(parts([true, true, true, true]), 0),
  declicOf(parts([true, true, true, true]), 0, { short: true }),
  COACH_RAW.declic,
];

describe('budget de mots — Prise et Retour', () => {
  it('Prise ≤ 12 (hors sujet)', () => {
    expect(words([`${PRISE_COPY.of} 2:00`, '1:24', 'P R E P', PRISE_COPY.finish])).toBeLessThanOrEqual(12);
    expect(words([PRISE_COPY.paused, PRISE_COPY.finish])).toBeLessThanOrEqual(12);
    expect(words([PRISE_COPY.analysing])).toBeLessThanOrEqual(12); // analyse : chrono et boutons masqués
  });

  it.each(DECLICS)('Retour ≤ 12 avec « Coach » (hors sujet et karaoké) — « %s »', (declic) => {
    const visible = ['84', RETOUR_COPY.outOf, declic, 'P R E P ?', 'Reprendre l’écoute', RETOUR_COPY.transcript, RETOUR_COPY.coach, RETOUR_COPY.again, RETOUR_COPY.nextGlyph];
    expect(words(visible)).toBeLessThanOrEqual(12);
    expect(fitsDeclic(declic)).toBe(true);
  });

  it('déclic du coach trop long ⇒ refusé (012 FR-010)', () => {
    expect(DECLIC_MAX_WORDS).toBe(7);
    expect(fitsDeclic('Votre exemple est fort mais votre conclusion reste beaucoup trop floue.')).toBe(false);
    expect(fitsDeclic('  ')).toBe(false);
  });
});

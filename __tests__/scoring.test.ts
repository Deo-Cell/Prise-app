import { SILENCE, type PrepPart, type Word } from '../src/features/prise/analysis';
import { fluencyOf, strictScore, type ScoreInput } from '../src/features/prise/scoring';

// Discours régulier : `n` mots distincts sur `sec` secondes, `tics` tics répartis, silences optionnels.
function speech(n: number, sec: number, { tics = 0, silences = [] as [number, number][] } = {}): Word[] {
  const per = sec / n;
  const words: Word[] = Array.from({ length: n }, (_, i) => ({
    text: i < tics ? 'euh' : `mot${i}`,
    start: i * per,
    end: (i + 1) * per,
    energy: 20,
    tic: i < tics,
    silence: false,
  }));
  for (const [at, len] of silences) words.splice(at, 0, { text: SILENCE, start: 0, end: len, energy: 2, tic: false, silence: true });
  return words;
}

const pillars = (strength: number, present = [true, true, true, true]): PrepPart[] =>
  (['Point', 'Raison', 'Exemple', 'Point final'] as const).map((name, i) => ({
    letter: (['P', 'R', 'E', 'P'] as const)[i],
    name,
    first: 0,
    last: 0,
    present: present[i],
    strength,
  }));

// Prise exemplaire de 2 min : 280 mots (140 mots/min), 4 piliers solides, coach enthousiaste.
const EXEMPLARY: ScoreInput = {
  words: speech(280, 120),
  parts: pillars(0.85),
  elapsedSec: 120,
  durationSec: 120,
  spokenSec: 120,
  relevance: 0.9,
  depth: 0.85,
};

describe('barème strict (012 US4)', () => {
  it('prise exemplaire ⇒ 85 ou plus', () => {
    expect(strictScore(EXEMPLARY)).toBeGreaterThanOrEqual(85);
  });

  it('85+ se mérite : tics fréquents ⇒ ≤ 84', () => {
    expect(strictScore({ ...EXEMPLARY, words: speech(280, 120, { tics: 6 }) })).toBeLessThanOrEqual(84);
  });

  it('85+ se mérite : un pilier faible ou absent ⇒ ≤ 84', () => {
    expect(strictScore({ ...EXEMPLARY, parts: pillars(0.5) })).toBeLessThanOrEqual(84);
    expect(strictScore({ ...EXEMPLARY, parts: pillars(0.9, [true, true, false, true]) })).toBeLessThanOrEqual(84);
  });

  it('sans coach (pertinence inconnue) ⇒ ≤ 84', () => {
    expect(strictScore({ ...EXEMPLARY, relevance: undefined, depth: undefined })).toBeLessThanOrEqual(84);
  });

  it('15 s sur un défi de 2 min ⇒ ≤ 35', () => {
    expect(strictScore({ ...EXEMPLARY, words: speech(35, 15), elapsedSec: 15, spokenSec: 15 })).toBeLessThanOrEqual(35);
  });

  it('complétude : < 50 % ⇒ ≤ 55 ; < 75 % ⇒ ≤ 75', () => {
    expect(strictScore({ ...EXEMPLARY, words: speech(130, 55), elapsedSec: 55, spokenSec: 55 })).toBeLessThanOrEqual(55);
    expect(strictScore({ ...EXEMPLARY, words: speech(200, 85), elapsedSec: 85, spokenSec: 85 })).toBeLessThanOrEqual(75);
  });

  it('hors-sujet ⇒ ≤ 45 ; pertinence moyenne ⇒ ≤ 60', () => {
    expect(strictScore({ ...EXEMPLARY, relevance: 0.2 })).toBeLessThanOrEqual(45);
    expect(strictScore({ ...EXEMPLARY, relevance: 0.5 })).toBeLessThanOrEqual(60);
  });

  it('moins de 30 mots ⇒ ≤ 40', () => {
    expect(strictScore({ ...EXEMPLARY, words: speech(25, 120) })).toBeLessThanOrEqual(40);
  });

  it('aucune parole ⇒ 0', () => {
    expect(strictScore({ ...EXEMPLARY, words: [] })).toBe(0);
    expect(strictScore({ ...EXEMPLARY, words: speech(1, 2, { silences: [[0, 2]] }).filter((w) => w.silence) })).toBe(0);
  });

  it('fluidité : débit trop lent, longs silences et tics pénalisent', () => {
    const base = strictScore(EXEMPLARY);
    expect(strictScore({ ...EXEMPLARY, words: speech(140, 120) })).toBeLessThan(base); // 70 mots/min
    expect(strictScore({ ...EXEMPLARY, words: speech(280, 120, { silences: [[50, 4], [120, 5]] }) })).toBeLessThan(base);
    expect(strictScore({ ...EXEMPLARY, words: speech(280, 120, { tics: 4 }) })).toBeLessThan(base);
  });

  it('note entière bornée 0–100, croissante avec la pertinence', () => {
    const low = strictScore({ ...EXEMPLARY, relevance: 0.6, depth: 0.3 });
    const high = strictScore({ ...EXEMPLARY, relevance: 0.75, depth: 0.7 });
    expect(Number.isInteger(low)).toBe(true);
    expect(low).toBeLessThan(high);
    expect(strictScore({ ...EXEMPLARY, relevance: 5, depth: 5 })).toBeLessThanOrEqual(100);
  });

  it('mesures de fluidité', () => {
    const f = fluencyOf(speech(60, 30, { tics: 2, silences: [[10, 3.5]] }), 30);
    expect(f).toMatchObject({ wordCount: 60, wpm: 120, ticsPerMin: 4, longSilences: 1 });
  });
});

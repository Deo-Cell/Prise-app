import { SILENCE, type Word } from '../src/features/prise/analysis';
import { applyCoach, coachMessages, parseCoach, partsFromCoach, prepSpans, type CoachPillar } from '../src/features/prise/coach';
import { band } from '../src/features/prise/partition';
import { buildResult } from '../src/features/prise/transcript';
import { COACH_RAW, coachFixture } from '../test-utils/coachFixture';

const word = (text: string, i: number, silence = false): Word => ({ text, start: i, end: i + 0.5, energy: 20, tic: false, silence });
// 50 mots parlés + 2 silences (indices 5 et 30 dans `words`).
const WORDS: Word[] = (() => {
  const spoken = Array.from({ length: 50 }, (_, i) => word(`m${i}`, i));
  spoken.splice(5, 0, word(SILENCE, 5, true));
  spoken.splice(30, 0, word(SILENCE, 30, true));
  return spoken;
})();

const pillar = (key: CoachPillar['key'], present: boolean, first: number | null, strength = 0.8): CoachPillar => ({ key, present, strength, first });

describe('coach — messages (012 FR-007)', () => {
  it('sujet exact, durées, niveau et mots numérotés (silences exclus)', () => {
    const [system, user] = coachMessages({ topic: 'Doit-on tout pardonner ?', level: 4, durationSec: 120, spokenSec: 95.4, words: WORDS.slice(0, 7) });
    expect(system.role).toBe('system');
    expect(system.content).toContain('JSON');
    expect(system.content).toContain('"P2"');
    expect(user.content).toContain('« Doit-on tout pardonner ? »');
    expect(user.content).toContain('120 s');
    expect(user.content).toContain('95 s');
    expect(user.content).toContain('4/5');
    expect(user.content).toContain('0:m0 1:m1 2:m2 3:m3 4:m4 5:m5');
    expect(user.content).not.toContain(`:${SILENCE}`);
  });

  it('niveau absent ou hors bornes ⇒ ramené à 1–5', () => {
    expect(coachMessages({ topic: 's', durationSec: 60, spokenSec: 60, words: [] })[1].content).toContain('3/5');
    expect(coachMessages({ topic: 's', level: 9, durationSec: 60, spokenSec: 60, words: [] })[1].content).toContain('5/5');
  });
});

describe('coach — validation (012 FR-008)', () => {
  it('réponse complète ⇒ Coach borné', () => {
    const c = parseCoach(COACH_RAW, 50);
    expect(c).toMatchObject({ relevance: 0.9, depth: 0.8, declic: COACH_RAW.declic, critique: COACH_RAW.critique });
    expect(c?.pillars.map((p) => p.key)).toEqual(['P', 'R', 'E', 'P2']);
    expect(c?.pillars[1]).toEqual({ key: 'R', present: true, strength: 0.8, first: 10 });
    expect(c?.suggestions).toEqual(['Remplacez « truc » par « acte ».', '« du coup » → « dès lors » : Connecteur plus soutenu.']);
  });

  it('pourcentages, chaînes, indices hors bornes, listes trop longues', () => {
    const c = parseCoach(
      {
        ...COACH_RAW,
        relevance: 72,
        depth: '0.4',
        prep: { P: { present: 'true', strength: 90, first: 0 }, R: { present: false, first: 3 }, E: { present: true, first: 999 }, P2: { present: true } },
        axes: ['a', '', 'b', 'c', 'd', 'e'],
        suggestions: ['1', '2', '3', '4', '5'],
      },
      50,
    );
    expect(c).toMatchObject({ relevance: 0.72, depth: 0.4 });
    expect(c?.pillars).toEqual([
      { key: 'P', present: true, strength: 0.9, first: 0 },
      { key: 'R', present: false, strength: 0, first: null },
      { key: 'E', present: true, strength: 0.5, first: 49 },
      { key: 'P2', present: true, strength: 0.5, first: null },
    ]);
    expect(c?.axes).toEqual(['a', 'b', 'c', 'd']);
    expect(c?.suggestions).toHaveLength(4);
  });

  it.each([
    ['non objet', 'texte'],
    ['sans pertinence', { ...COACH_RAW, relevance: undefined }],
    ['pertinence négative', { ...COACH_RAW, relevance: -1 }],
    ['sans critique', { ...COACH_RAW, critique: ' ' }],
    ['sans version corrigée', { ...COACH_RAW, corrected: undefined }],
    ['piliers manquants', { ...COACH_RAW, prep: [COACH_RAW.prep[0]] }],
  ])('invalide (%s) ⇒ null', (_, raw) => {
    expect(parseCoach(raw, 50)).toBeNull();
  });
});

describe('coach — piliers sur la Partition (R5)', () => {
  it('débuts mappés sur les mots (silences inclus), parts contiguës couvrant tout', () => {
    const parts = partsFromCoach(WORDS, [pillar('P', true, 0), pillar('R', true, 10), pillar('E', true, 20), pillar('P2', true, 40)]);
    // mot parlé 10 ⇒ indice 11 (un silence avant) ; 20 ⇒ 21 ; 40 ⇒ 42.
    expect(parts.map((p) => [p.first, p.last])).toEqual([[0, 10], [11, 20], [21, 41], [42, 51]]);
    expect(parts.map((p) => p.name)).toEqual(['Point', 'Raison', 'Exemple', 'Point final']);
    expect(band(parts, WORDS.length).reduce((s, b) => s + b.share, 0)).toBeCloseTo(1);
  });

  it('pilier absent ⇒ part nulle ; premier présent étendu au mot 0', () => {
    const parts = partsFromCoach(WORDS, [pillar('P', false, null), pillar('R', true, 5), pillar('E', true, 30), pillar('P2', false, null)]);
    expect(parts[0]).toMatchObject({ present: false, strength: 0, first: 0, last: -1 });
    expect(parts[1]).toMatchObject({ present: true, first: 0 });
    expect(parts[3]).toMatchObject({ present: false, first: WORDS.length, last: WORDS.length - 1 });
    expect(band(parts, WORDS.length)).toHaveLength(2);
  });

  it('indices désordonnés ⇒ rendus croissants', () => {
    const parts = partsFromCoach(WORDS, [pillar('P', true, 0), pillar('R', true, 30), pillar('E', true, 10), pillar('P2', true, 45)]);
    expect(parts[2].first).toBeGreaterThanOrEqual(parts[1].first);
    expect(parts[2].last).toBe(parts[2].first - 1 + (parts[3].first - parts[2].first));
  });
});

describe('coach — application au résultat', () => {
  const tokens = Array.from({ length: 280 }, (_, i) => ({ text: `mot${i}`, start: i * 0.42, end: i * 0.42 + 0.35 }));
  const local = buildResult({ tokens, envelope: [], elapsedSec: 120, durationSec: 120 });

  it('piliers, barème avec pertinence et déclic du coach', () => {
    const r = applyCoach(local, coachFixture(), { elapsedSec: 120, durationSec: 120 });
    expect(r.coach).toBeDefined();
    expect(r.declic).toBe(coachFixture().declic);
    expect(r.parts.map((p) => p.first)).toEqual([0, 10, 20, 40]);
    expect(r.score).toBeGreaterThan(local.score);
    expect(r.words).toBe(local.words);
  });

  it('déclic trop long ⇒ déclic local', () => {
    const r = applyCoach(local, coachFixture({ declic: 'Une phrase beaucoup trop longue pour tenir sur le Retour.' }), { elapsedSec: 120, durationSec: 120 });
    expect(r.declic).toBe('Structure nette, voix posée.');
  });

  it('hors-sujet ⇒ note plafonnée à 45', () => {
    expect(applyCoach(local, coachFixture({ relevance: 0.2 }), { elapsedSec: 120, durationSec: 120 }).score).toBeLessThanOrEqual(45);
  });
});

describe('version corrigée balisée', () => {
  it('balises PREP séparées du texte', () => {
    expect(prepSpans('[Point] A. [Raison] B. [exemple] C. [Point final] D.')).toEqual([
      { tag: 'Point', text: 'Point' },
      { tag: null, text: 'A.' },
      { tag: 'Raison', text: 'Raison' },
      { tag: null, text: 'B.' },
      { tag: 'Exemple', text: 'Exemple' },
      { tag: null, text: 'C.' },
      { tag: 'Point final', text: 'Point final' },
      { tag: null, text: 'D.' },
    ]);
    expect(prepSpans('Sans balise.')).toEqual([{ tag: null, text: 'Sans balise.' }]);
  });
});

import { SILENCE } from '../src/features/prise/analysis';
import { strictScore } from '../src/features/prise/scoring';
import { band } from '../src/features/prise/partition';
import { buildResult, energyOf, mergeFinals, SCORE_EMPTY, segmentsToTokens } from '../src/features/prise/transcript';

const seg = (text: string, startMs: number, endMs: number) => ({ text, startMs, endMs });
const tokensOf = (text: string, gapAt = -1, gap = 0) =>
  text.split(' ').map((w, i) => {
    const start = i * 0.5 + (i > gapAt && gapAt >= 0 ? gap : 0);
    return { text: w, start, end: start + 0.4 };
  });

describe('transcription → Partition (011 R8)', () => {
  it('résultats finaux : cumulatif remplacé, morceaux ajoutés et décalés', () => {
    expect(mergeFinals([
      { transcript: 'Bonjour', segments: [seg('Bonjour', 0, 400)] },
      { transcript: 'Bonjour à tous', segments: [seg('Bonjour', 0, 400), seg('à', 450, 500), seg('tous', 550, 900)] },
    ]).segments).toHaveLength(3);
    const m = mergeFinals([
      { transcript: 'Un', segments: [seg('Un', 0, 300)] },
      { transcript: 'Deux', segments: [seg('Deux', 0, 300)] },
    ]);
    expect(m.transcript).toBe('Un Deux');
    expect(m.segments[1]).toMatchObject({ startMs: 300, endMs: 600 });
  });

  it('segments ⇒ mots horodatés ; sans segments ⇒ répartis sur la durée', () => {
    expect(segmentsToTokens({ transcript: 'du coup', segments: [seg('du coup', 1000, 2000)] }, 10)).toEqual([
      { text: 'du', start: 1, end: 1.5 },
      { text: 'coup', start: 1.5, end: 2 },
    ]);
    expect(segmentsToTokens({ transcript: 'a b c d', segments: [] }, 8).map((t) => t.start)).toEqual([0, 2, 4, 6]);
  });

  it('énergie : niveau moyen pendant le mot, bornée 8–42 ; sans relevé 20', () => {
    const env = [{ t: 0.1, v: 0 }, { t: 0.2, v: 1 }, { t: 2, v: 1 }];
    expect(energyOf(env, 0, 0.3)).toBe(25);
    expect(energyOf(env, 1.9, 2.1)).toBe(42);
    expect(energyOf(env, 5, 6)).toBe(20);
  });

  it('vrais mots, vrais tics, silence ≥ 1 s, barème strict (012)', () => {
    const r = buildResult({
      tokens: tokensOf('Du coup, euh, je pense que la lecture rend libre.', 3, 1.5),
      envelope: [],
      elapsedSec: 20,
      durationSec: 20,
    });
    const texts = r.words.map((w) => w.text);
    expect(texts).toEqual(['Du coup,', 'euh,', 'je', SILENCE, 'pense', 'que', 'la', 'lecture', 'rend', 'libre.']);
    expect(r.tics).toBe(2);
    expect(r.words.filter((w) => w.tic).map((w) => w.text)).toEqual(['Du coup,', 'euh,']);
    expect(r.score).toBe(strictScore({ words: r.words, parts: r.parts, elapsedSec: 20, durationSec: 20, spokenSec: 20 }));
    expect(r.score).toBeLessThanOrEqual(40); // moins de 30 mots
    expect(r.spokenSec).toBe(20);
  });

  it('bandes PREP temporelles : contiguës, couvrent tous les mots ; bande sans mot absente', () => {
    const tokens = Array.from({ length: 40 }, (_, i) => ({ text: `m${i}`, start: i * 3, end: i * 3 + 2 }));
    const r = buildResult({ tokens, envelope: [], elapsedSec: 120, durationSec: 120 });
    expect(r.parts[0].first).toBe(0);
    r.parts.slice(1).forEach((p, i) => expect(p.first).toBe(r.parts[i].last + 1));
    expect(r.parts[3].last).toBe(r.words.length - 1);
    expect(r.parts.every((p) => p.present)).toBe(true);
    expect(band(r.parts, r.words.length).reduce((s, b) => s + b.share, 0)).toBeCloseTo(1);

    const early = buildResult({ tokens: tokens.slice(0, 3), envelope: [], elapsedSec: 120, durationSec: 120 });
    expect(early.parts.map((p) => p.present)).toEqual([true, false, false, false]);
    expect(band(early.parts, early.words.length)).toHaveLength(1);
  });

  it('temps PREP non atteint (règle 008) ⇒ absent même avec des mots', () => {
    const r = buildResult({ tokens: tokensOf('un deux trois quatre cinq six'), envelope: [], elapsedSec: 12, durationSec: 120 });
    expect(r.parts.map((p) => p.present)).toEqual([true, false, false, false]);
  });

  it('aucune parole : Partition vide, score 0, déclic « Il manque votre Point. »', () => {
    const r = buildResult({ tokens: [], envelope: [], elapsedSec: 30, durationSec: 120 });
    expect(r.words).toEqual([]);
    expect(r.tics).toBe(0);
    expect(r.score).toBe(SCORE_EMPTY);
    expect(SCORE_EMPTY).toBe(0);
    expect(r.declic).toBe('Il manque votre Point.');
  });
});

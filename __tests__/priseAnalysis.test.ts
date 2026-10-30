import { declicOf, demoAnalysis, scoreOf, type PrepPart } from '../src/features/prise/analysis';

const parts = (present: boolean[]): PrepPart[] =>
  (['Point', 'Raison', 'Exemple', 'Point final'] as const).map((name, i) => ({
    letter: (['P', 'R', 'E', 'P'] as const)[i],
    name,
    first: 0,
    last: 0,
    present: present[i],
    strength: 1,
  }));

describe('analyse de la prise', () => {
  it('score = clamp(94 − 4·tics − 8·absents, 44, 96)', () => {
    expect(scoreOf(0, 0)).toBe(94);
    expect(scoreOf(3, 0)).toBe(82);
    expect(scoreOf(3, 1)).toBe(74);
    expect(scoreOf(10, 4)).toBe(44);
  });

  it('phrase-déclic : 4 cas du prototype', () => {
    expect(declicOf(parts([true, true, true, false]), 0)).toBe('Il manque la conclusion. Revenez à votre Point.');
    expect(declicOf(parts([true, false, false, false]), 0)).toBe('Il manque votre Raison.');
    expect(declicOf(parts([false, false, false, false]), 0)).toBe('Il manque votre Point.');
    expect(declicOf(parts([true, true, true, true]), 3)).toBe('Structure nette. Vos tics tombent aux transitions.');
    expect(declicOf(parts([true, true, true, true]), 2)).toBe('Structure nette, voix posée.');
  });

  it.each([1, 12, 60, 120])('transcription toujours complète (%s s sur 120) : 62 mots, 3 tics (009)', (s) => {
    const r = demoAnalysis({ elapsedSec: s, durationSec: 120 });
    expect(r.words).toHaveLength(62);
    expect(r.tics).toBe(3);
    expect(r.words[61].end).toBeCloseTo(s);
    expect(r.words[0].start).toBe(0);
  });

  it('prise complète : 4 temps, 3 tics, score 82', () => {
    const r = demoAnalysis({ elapsedSec: 120, durationSec: 120 });
    expect(r.words).toHaveLength(62);
    expect(r.parts.every((p) => p.present)).toBe(true);
    expect(r.tics).toBe(3);
    expect(r.score).toBe(82);
    expect(r.declic).toBe('Structure nette. Vos tics tombent aux transitions.');
    expect(r.words[10]).toMatchObject({ text: 'euh', tic: true });
    expect(r.words[8]).toMatchObject({ silence: true, energy: 2 });
    expect(r.words[61].end).toBeCloseTo(120);
  });

  it('prise à 80 % : conclusion absente', () => {
    const r = demoAnalysis({ elapsedSec: 96, durationSec: 120 });
    expect(r.parts.map((p) => p.present)).toEqual([true, true, true, false]);
    expect(r.declic).toBe('Il manque la conclusion. Revenez à votre Point.');
    expect(r.score).toBe(scoreOf(3, 1));
  });

  it('prise très courte : aucun temps, 3 tics comptés', () => {
    const r = demoAnalysis({ elapsedSec: 3, durationSec: 120 });
    expect(r.parts.some((p) => p.present)).toBe(false);
    expect(r.score).toBe(scoreOf(3, 4));
    expect(r.declic).toBe('Il manque votre Point.');
  });

  it('prise de 12 s sur 120 : seul le Point est présent', () => {
    expect(demoAnalysis({ elapsedSec: 12, durationSec: 120 }).parts.map((p) => p.present)).toEqual([true, false, false, false]);
  });
});

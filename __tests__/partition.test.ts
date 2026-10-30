import { demoAnalysis } from '../src/features/prise/analysis';
import { band, karaoke, playLabel, segmentWindow, ticWindow, wordIndexAt } from '../src/features/prise/partition';

const r = demoAnalysis({ elapsedSec: 120, durationSec: 120 });
const n = r.words.length;

describe('Partition', () => {
  it('mot courant à une position', () => {
    expect(wordIndexAt(0, n)).toBe(0);
    expect(wordIndexAt(0.5, n)).toBe(31);
    expect(wordIndexAt(1, n)).toBe(n - 1);
  });

  it('karaoké : 5 mots centrés, tics signalés, bords vides', () => {
    expect(karaoke(r.words, 10).map((w) => w.text)).toEqual(['·', 'c’était', 'euh', 'un', 'oral']);
    expect(karaoke(r.words, 10)[2]).toMatchObject({ text: 'euh', tic: true, offset: 0 });
    expect(karaoke(r.words, 0).map((w) => w.text).slice(0, 2)).toEqual(['', '']);
  });

  it('bande PREP proportionnelle (somme = 1 pour une prise complète)', () => {
    const b = band(r.parts, n);
    expect(b).toHaveLength(4);
    expect(b.reduce((s, x) => s + x.share, 0)).toBeCloseTo(1);
    expect(b[0].share).toBeCloseTo(17 / 62);
  });

  it('bande d’une prise courte : 4 segments, seul le Point présent (009)', () => {
    const short = demoAnalysis({ elapsedSec: 30, durationSec: 120 });
    expect(band(short.parts, short.words.length).map((b) => b.present)).toEqual([true, false, false, false]);
  });

  it('fenêtres de réécoute', () => {
    expect(ticWindow(10, 62)).toEqual([8 / 62, 13 / 62]);
    expect(ticWindow(0, 62)[0]).toBe(0);
    expect(segmentWindow(r.parts[1], n)).toEqual([17 / 62, 32 / 62]);
  });

  it('libellé de lecture', () => {
    expect(playLabel({ playing: false, pos: 0 }, 96)).toBe('Réécouter · 1:36');
    expect(playLabel({ playing: true, pos: 0.3 }, 96)).toBe('Pause');
    expect(playLabel({ playing: false, pos: 0.3 }, 96)).toBe('Reprendre l’écoute');
    expect(playLabel({ playing: false, pos: 1 }, 96)).toBe('Réécouter · 1:36');
  });
});

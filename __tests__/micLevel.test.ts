import { breath, dbToLevel, smooth } from '../src/ui/ondeMath';

describe('ondeMath', () => {
  it('convertit les dBFS en niveau 0–1', () => {
    expect(dbToLevel(-60)).toBe(0);
    expect(dbToLevel(0)).toBe(1);
    expect(dbToLevel(-30)).toBeCloseTo(0.5);
    expect(dbToLevel(-120)).toBe(0);
    expect(dbToLevel(12)).toBe(1);
  });

  it('lisse l’amplitude à 0,14 par frame', () => {
    expect(smooth(0, 1)).toBeCloseTo(0.14);
    expect(smooth(0.5, 0.5)).toBeCloseTo(0.5);
  });

  it('fige l’orbe sous le seuil de silence 0,05', () => {
    expect(smooth(0.2, 0.04)).toBeCloseTo(0.2 - 0.2 * 0.14);
  });

  it('respiration dans [0,1], période ≈ 5 s', () => {
    for (let s = 0; s < 10; s += 0.1) {
      expect(breath(s)).toBeGreaterThanOrEqual(0);
      expect(breath(s)).toBeLessThanOrEqual(1);
    }
    expect(breath(0)).toBeCloseTo(breath((2 * Math.PI) / 1.25));
  });
});

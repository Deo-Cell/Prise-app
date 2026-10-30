import {
  durationProgress,
  formatDuration,
  levelProgress,
  needleAngle,
  nextDuration,
  nextLevel,
} from '../src/features/today/dials';

describe('molettes', () => {
  it('cycle de durée 2:00 → 3:00 → 1:00 → 2:00', () => {
    expect(nextDuration(120)).toBe(180);
    expect(nextDuration(180)).toBe(60);
    expect(nextDuration(60)).toBe(120);
  });

  it('cycle de niveau 1–5', () => {
    expect(nextLevel(3)).toBe(4);
    expect(nextLevel(5)).toBe(1);
  });

  it('progression du prototype (course max 78 %)', () => {
    expect(durationProgress(60)).toBeCloseTo(0.2);
    expect(durationProgress(120)).toBeCloseTo(0.4);
    expect(durationProgress(180)).toBeCloseTo(0.6);
    expect(levelProgress(1)).toBeCloseTo(0.156);
    expect(levelProgress(5)).toBeCloseTo(0.78);
  });

  it('angle de l’aiguille = 220° + p × 360°', () => {
    expect(needleAngle(0)).toBe(220);
    expect(needleAngle(0.5)).toBe(400);
  });

  it('formate la durée en chiffres', () => {
    expect(formatDuration(60)).toBe('1:00');
    expect(formatDuration(120)).toBe('2:00');
    expect(formatDuration(180)).toBe('3:00');
  });
});

import { latest, shortDate, signature } from '../src/features/atelier/memory';

describe('Mémoire', () => {
  it('dates courtes', () => {
    expect(shortDate('2026-10-30', '2026-10-30')).toBe('Aujourd’hui');
    expect(shortDate('2026-10-29', '2026-10-30')).toBe('Hier');
    expect(shortDate('2026-10-24', '2026-10-30')).toBe('24 oct.');
    expect(shortDate('2026-08-02', '2026-10-30')).toBe('2 août');
    expect(shortDate('2026-10-31', '2026-11-01')).toBe('Hier');
  });

  it('signature déterministe, 28 barres de 3 à 16', () => {
    const a = signature(7);
    expect(a).toHaveLength(28);
    expect(signature(7)).toEqual(a);
    expect(a.every((h) => h >= 3 && h <= 16)).toBe(true);
    expect(signature(3)).not.toEqual(a);
    expect(signature(3)[0]).toBe(Math.round(3 + Math.abs(Math.sin(3) * Math.sin(6)) * 13));
  });

  it('3 plus récentes, de la plus récente à la plus ancienne', () => {
    const h = ['2026-10-20', '2026-10-29', '2026-10-24', '2026-10-22'].map((date, seed) => ({ date, topic: date, score: 70, seed }));
    expect(latest(h).map((p) => p.date)).toEqual(['2026-10-29', '2026-10-24', '2026-10-22']);
  });
});

import { clampLens, lensStretch, lensTransform, snapIndex } from '../src/features/dock/lens';

describe('lentille du Dock', () => {
  it('reste dans le Dock', () => {
    expect(clampLens(-5, 119)).toBe(0);
    expect(clampLens(200, 119)).toBe(119);
    expect(clampLens(40, 119)).toBe(40);
  });

  it('se pose sur l’onglet le plus proche', () => {
    expect(snapIndex(59, 119)).toBe(0);
    expect(snapIndex(60, 119)).toBe(1);
    expect(snapIndex(119, 119)).toBe(1);
  });

  it('s’étire avec la vitesse, au plus +25 %', () => {
    expect(lensStretch(0, false)).toBe(0);
    expect(lensStretch(400, false)).toBeCloseTo(0.1);
    expect(lensStretch(-400, false)).toBeCloseTo(0.1);
    expect(lensStretch(2000, false)).toBe(0.25);
    expect(lensStretch(4000, true)).toBe(0);
  });

  it('transforme : étirement, écrasement, soulèvement', () => {
    const tr = lensTransform(0.25, 1);
    expect(tr.scaleX).toBeCloseTo(1.25);
    expect(tr.scaleY).toBeCloseTo(0.9);
    expect(tr.scale).toBeCloseTo(1.06);
    expect(lensTransform(0, 0)).toEqual({ scaleX: 1, scaleY: 1, scale: 1 });
  });
});

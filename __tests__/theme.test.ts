import { dark, fontHeight, glyphLine, light, radius, space, type as typo } from '../src/theme/theme';

describe('theme tokens', () => {
  it('dark et light exposent les mêmes clés', () => {
    expect(Object.keys(light).sort()).toEqual(Object.keys(dark).sort());
  });

  it('reprend les valeurs DESIGN.md §1.4', () => {
    expect(dark.bg).toBe('#06050C');
    expect(dark.ink).toBe('#F3F2F8');
    expect(dark.violet).toBe('#8B5CF6');
    expect(dark.magenta).toBe('#F0509A');
    expect(light.bg).toBe('#FAFAFC');
    expect(light.ink).toBe('#0B0A12');
    expect(light.violet).toBe('#8250EE');
    expect(light.magenta).toBe('#DE3F89');
    expect(space.xl).toBe(22);
    expect(radius.sheet).toBe(44);
  });
});

// SC-007 : contraste WCAG ≥ 4,5:1 pour ink et ink2, sur bg et sur sheet (composée sur bg).
type RGBA = [number, number, number, number];

const parse = (c: string): RGBA => {
  if (c.startsWith('#')) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const [r, g, b, a = 1] = c.replace(/[^\d.,]/g, '').split(',').map(Number);
  return [r, g, b, a];
};

const over = (top: RGBA, base: RGBA): RGBA => {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + base[i] * (1 - a)).concat(1) as RGBA;
};

const luminance = ([r, g, b]: RGBA) => {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};

const contrast = (fg: string, bgColor: RGBA) => {
  const a = luminance(over(parse(fg), bgColor));
  const b = luminance(bgColor);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

describe.each([
  ['dark', dark],
  ['light', light],
])('contraste %s', (_, p) => {
  const bg = parse(p.bg);
  const sheet = over(parse(p.sheet), bg);
  it.each([
    ['ink / bg', p.ink, bg],
    ['ink2 / bg', p.ink2, bg],
    ['ink / sheet', p.ink, sheet],
    ['ink2 / sheet', p.ink2, sheet],
  ])('%s ≥ 4,5:1', (__, fg, base) => {
    expect(contrast(fg as string, base as RGBA)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('interlignes (009)', () => {
  it.each(['displayScore', 'displayTimer'] as const)('%s : interligne ≥ hauteur de police (aucun rognage)', (k) => {
    const s = typo[k];
    expect(s.lineHeight!).toBeGreaterThanOrEqual(fontHeight * s.fontSize!);
  });

  it('glyphLine arrondit au-dessus', () => {
    expect(glyphLine(20)).toBe(26);
    expect(glyphLine(112)).toBeGreaterThanOrEqual(141);
  });
});

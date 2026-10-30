import { splashTimeline } from '../src/screens/splashTimeline';

describe('splashTimeline', () => {
  const tl = splashTimeline(false);

  it('respecte la chronologie du prototype', () => {
    expect(tl.haptic).toBe(1050);
    expect(tl.out).toEqual(expect.objectContaining({ delay: 2200, duration: 500 }));
    expect(tl.done).toBe(2700);
    expect(tl.glow).toEqual(expect.objectContaining({ delay: 200, duration: 1600 }));
    expect(tl.ring).toEqual(expect.objectContaining({ delay: 0, duration: 900 }));
    expect(tl.dot).toEqual(expect.objectContaining({ delay: 550, duration: 800 }));
    expect(tl.word).toEqual(expect.objectContaining({ delay: 1100, duration: 700 }));
  });

  it('la sortie se termine exactement à la fin', () => {
    expect(tl.out.delay + tl.out.duration).toBe(tl.done);
  });

  it('Reduce Motion : ni rotation ni rebond', () => {
    const reduced = splashTimeline(true);
    expect(reduced.ring.rotate).toBe(0);
    expect(reduced.dot.overshoot).toBe(0);
    expect(tl.ring.rotate).toBeGreaterThan(0);
    expect(tl.dot.overshoot).toBeGreaterThan(0);
  });
});

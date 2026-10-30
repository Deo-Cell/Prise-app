import { formatClock, liveDots } from '../src/features/prise/clock';

describe('chronomètre et points PREP', () => {
  it.each([
    [0, '0:00'],
    [9.9, '0:09'],
    [61, '1:01'],
    [120, '2:00'],
    [-3, '0:00'],
  ])('%s s ⇒ %s', (s, out) => expect(formatClock(s)).toBe(out));

  it('points allumés à need − 4 %', () => {
    expect(liveDots(0, 100)).toEqual([false, false, false, false]);
    expect(liveDots(6, 100)).toEqual([true, false, false, false]);
    expect(liveDots(29, 100)).toEqual([true, true, false, false]);
    expect(liveDots(58, 100)).toEqual([true, true, true, false]);
    expect(liveDots(88, 100)).toEqual([true, true, true, true]);
    expect(liveDots(5, 0)).toEqual([false, false, false, false]);
  });
});

import { crossesFinal, FINAL_SEC, formatClock, inFinal, liveDots } from '../src/features/prise/clock';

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

describe('10 dernières secondes (012 US1)', () => {
  it('fenêtre finale : restant ≤ 10 s, durée > 10 s, avant la fin', () => {
    expect(FINAL_SEC).toBe(10);
    expect(inFinal(49.9, 60)).toBe(false);
    expect(inFinal(50, 60)).toBe(true);
    expect(inFinal(59.9, 60)).toBe(true);
    expect(inFinal(60, 60)).toBe(false);
    expect(inFinal(0, 10)).toBe(false);
    expect(inFinal(3, 8)).toBe(false);
  });

  it('franchissement unique du seuil', () => {
    expect(crossesFinal(49.9, 50, 60)).toBe(true);
    expect(crossesFinal(50, 50.1, 60)).toBe(false);
    expect(crossesFinal(40, 45, 60)).toBe(false);
    expect(crossesFinal(49.9, 60, 60)).toBe(false); // fin atteinte d'un coup : pas de signal
    expect(crossesFinal(0, 0.1, 10)).toBe(false);
  });
});

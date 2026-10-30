import { formatAnalysed, formatStreak, formatTics, isTodayDone, sealProgress, weekDots } from '../src/features/today/profileStats';

const NBSP = ' ';

describe('statistiques de profil', () => {
  it('formats des dalles', () => {
    expect(formatStreak(14)).toBe(`14${NBSP}j`);
    expect(formatAnalysed(258)).toBe(`4${NBSP}h${NBSP}18`);
    expect(formatAnalysed(0)).toBe(`0${NBSP}h${NBSP}00`);
    expect(formatAnalysed(258.9)).toBe(`4${NBSP}h${NBSP}18`);
    expect(formatTics(-62)).toBe(`−62${NBSP}%`);
    expect(formatTics(12)).toBe(`+12${NBSP}%`);
    expect(formatTics(null)).toBe('—');
  });

  it('semaine du lundi au dimanche', () => {
    const dots = weekDots(['2026-10-26', '2026-10-28', '2026-10-20'], '2026-10-29');
    expect(dots.map((d) => d.date)).toEqual([
      '2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29', '2026-10-30', '2026-10-31', '2026-11-01',
    ]);
    expect(dots.map((d) => d.initial).join('')).toBe('LMMJVSD');
    expect(dots.map((d) => d.done)).toEqual([true, false, true, false, false, false, false]);
  });

  it('un dimanche reste dans sa semaine', () => {
    expect(weekDots([], '2026-11-01')[0].date).toBe('2026-10-26');
  });

  it('anneau du Sceau', () => {
    expect(sealProgress(false)).toBe(0.72);
    expect(sealProgress(true)).toBe(1);
    expect(isTodayDone(['2026-10-29'], '2026-10-29')).toBe(true);
    expect(isTodayDone(['2026-10-28'], '2026-10-29')).toBe(false);
  });
});

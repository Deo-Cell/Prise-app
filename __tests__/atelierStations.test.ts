import {
  completeDefi,
  DEFAULT_PROGRESS,
  defiStatus,
  initialStation,
  isAtelierProgress,
  STATIONS,
  type AtelierProgress,
} from '../src/features/atelier/stations';

describe('stations', () => {
  it('6 stations, ordre et teintes de DESIGN.md §1.3', () => {
    expect(STATIONS.map((s) => [s.name, s.hue])).toEqual([
      ['Souffle', 285],
      ['Silence', 300],
      ['Structure', 320],
      ['Rythme', 335],
      ['Intonation', 350],
      ['Impro', 5],
    ]);
  });

  it('titres de défis ≤ 5 mots', () => {
    for (const s of STATIONS) for (const d of s.defis) expect(d.title.split(/\s+/).filter((w) => /\w/.test(w)).length).toBeLessThanOrEqual(5);
  });

  it('statuts : faits, en cours, à venir', () => {
    expect([0, 1, 2, 3].map((i) => defiStatus(2, i))).toEqual(['done', 'done', 'current', 'upcoming']);
  });

  it('graine du prototype', () => {
    expect(DEFAULT_PROGRESS.done.silence).toBe(2);
    expect(DEFAULT_PROGRESS.unlocked).not.toContain('intonation');
    expect(initialStation(DEFAULT_PROGRESS)).toBe('silence');
    expect(isAtelierProgress(DEFAULT_PROGRESS)).toBe(true);
  });

  it('seul le défi en cours avance', () => {
    expect(completeDefi(DEFAULT_PROGRESS, { station: 'silence', index: 2 }).done.silence).toBe(3);
    expect(completeDefi(DEFAULT_PROGRESS, { station: 'silence', index: 0 })).toBe(DEFAULT_PROGRESS);
    expect(completeDefi(DEFAULT_PROGRESS, { station: 'silence', index: 3 })).toBe(DEFAULT_PROGRESS);
    expect(completeDefi(DEFAULT_PROGRESS, { station: 'intonation', index: 0 })).toBe(DEFAULT_PROGRESS);
  });

  it('station complète ⇒ la suivante verrouillée se débloque', () => {
    let p: AtelierProgress = DEFAULT_PROGRESS;
    for (let i = 0; i < 3; i++) p = completeDefi(p, { station: 'rythme', index: i });
    expect(p.done.rythme).toBe(3);
    expect(p.unlocked).toContain('intonation');
    expect(p.unlocked).not.toContain('impro');
  });

  it('station sélectionnée verrouillée ⇒ première débloquée non terminée', () => {
    expect(initialStation({ ...DEFAULT_PROGRESS, selected: 'impro' })).toBe('silence');
  });

  it('progression invalide rejetée', () => {
    expect(isAtelierProgress(null)).toBe(false);
    expect(isAtelierProgress({ ...DEFAULT_PROGRESS, done: { ...DEFAULT_PROGRESS.done, souffle: 9 } })).toBe(false);
    expect(isAtelierProgress({ ...DEFAULT_PROGRESS, selected: 'x' })).toBe(false);
  });
});

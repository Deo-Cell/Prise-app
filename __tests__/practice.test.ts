import * as SecureStore from 'expo-secure-store';
import { FRESH_PROGRESS } from '../src/features/atelier/stations';
import {
  accountPrefix,
  addDays,
  addSpoken,
  createLocalPractice,
  FRESH_SEED,
  freshStats,
  localDate,
  localPractice,
  recordDay,
} from '../src/services/practice';

const reset = (SecureStore as unknown as { __reset: () => void }).__reset;

describe('localPractice', () => {
  beforeEach(() => reset());

  it('réglages par défaut : 2:00 et niveau 3', async () => {
    expect(await localPractice.getSettings()).toEqual({ durationSec: 120, level: 3 });
  });

  it('valeurs invalides ⇒ défauts', async () => {
    await SecureStore.setItemAsync('prise.practice', JSON.stringify({ durationSec: 90, level: 7 }));
    expect(await localPractice.getSettings()).toEqual({ durationSec: 120, level: 3 });
    await SecureStore.setItemAsync('prise.practice', '{oops');
    expect(await localPractice.getSettings()).toEqual({ durationSec: 120, level: 3 });
  });

  it('aller-retour des réglages et préférences', async () => {
    await localPractice.setSettings({ durationSec: 180, level: 4 });
    expect(await localPractice.getSettings()).toEqual({ durationSec: 180, level: 4 });
    expect(await localPractice.getPrefs()).toEqual({ faceIdLock: false, hapticCoach: true });
    await localPractice.setPrefs({ faceIdLock: true, hapticCoach: false });
    expect(await localPractice.getPrefs()).toEqual({ faceIdLock: true, hapticCoach: false });
  });

  it('sujet : null puis aller-retour', async () => {
    expect(await localPractice.getTopic()).toBeNull();
    await localPractice.setTopic({ index: 2, date: '2026-10-29' });
    expect(await localPractice.getTopic()).toEqual({ index: 2, date: '2026-10-29' });
  });

  it('statistiques démo initialisées une seule fois', async () => {
    const first = await localPractice.getStats('2026-10-29');
    expect(first).toEqual({
      streakDays: 14,
      analysedMinutes: 258,
      ticsChangePct: -62,
      doneDates: ['2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27', '2026-10-28'],
      seeded: true,
    });
    expect(await localPractice.getStats('2026-11-15')).toEqual(first);
  });
});

describe('dates locales', () => {
  it('formate YYYY-MM-DD et ajoute des jours', () => {
    expect(localDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('Atelier : graine du prototype, aller-retour, valeur invalide ⇒ graine', async () => {
    const seed = await localPractice.getAtelier();
    expect(seed.done).toMatchObject({ souffle: 3, silence: 2, structure: 1, rythme: 0 });
    expect(seed.selected).toBe('silence');
    await localPractice.setAtelier({ ...seed, selected: 'structure' });
    expect((await localPractice.getAtelier()).selected).toBe('structure');
    await SecureStore.setItemAsync('prise.atelier', JSON.stringify({ done: {} }));
    expect(await localPractice.getAtelier()).toEqual(seed);
  });

  it('Mémoire : 3 prises démo datées depuis le jour de la graine, puis stables', async () => {
    const h = await localPractice.getHistory('2026-10-30');
    expect(h.map((p) => [p.date, p.score])).toEqual([
      ['2026-10-29', 84],
      ['2026-10-24', 79],
      ['2026-10-22', 71],
    ]);
    expect(await localPractice.getHistory('2026-11-02')).toEqual(h);
  });

  it('fin de prise : Mémoire en tête, jour fait, feuille PREP vue (008)', async () => {
    await localPractice.addHistory({ date: '2026-10-30', topic: 'Sujet', score: 82, seed: 9 });
    const h = await localPractice.getHistory('2026-10-30');
    expect(h[0]).toEqual({ id: expect.stringMatching(/^[0-9a-f-]{36}$/), date: '2026-10-30', topic: 'Sujet', score: 82, seed: 9 });
    expect(h).toHaveLength(4);
    await localPractice.markDone('2026-10-30');
    await localPractice.markDone('2026-10-30');
    expect((await localPractice.getStats('2026-10-30')).doneDates.filter((d) => d === '2026-10-30')).toHaveLength(1);
    expect(await localPractice.getPrepSeen()).toBe(false);
    await localPractice.setPrepSeen();
    expect(await localPractice.getPrepSeen()).toBe(true);
  });
});

describe('statistiques de fin de prise (010)', () => {
  const base = { ...freshStats(), streakDays: 4, doneDates: ['2026-10-29'] };
  beforeEach(() => reset());

  it('série : +1 si la veille est faite, 1 sinon, inchangée si le jour l’est déjà', () => {
    const next = recordDay(base, '2026-10-30');
    expect(next).toMatchObject({ streakDays: 5, doneDates: ['2026-10-29', '2026-10-30'] });
    expect(recordDay(next, '2026-10-30')).toBe(next);
    expect(recordDay(base, '2026-11-02')).toMatchObject({ streakDays: 1 });
  });

  it('minutes analysées += durée parlée / 60', () => {
    expect(addSpoken(base, 90).analysedMinutes).toBe(1.5);
    expect(addSpoken(base, 0)).toBe(base);
  });

  it('fin de prise locale : série démo 14 → 15, minutes + durée, tics conservés', async () => {
    await localPractice.addHistory({ date: '2026-10-30', topic: 'S', score: 80, seed: 1, durationSec: 120, tics: 3 });
    await localPractice.markDone('2026-10-30');
    const s = await localPractice.getStats('2026-10-30');
    expect(s.streakDays).toBe(15);
    expect(s.analysedMinutes).toBe(260);
    expect((await localPractice.getHistory('2026-10-30'))[0]).toMatchObject({ durationSec: 120, tics: 3 });
  });
});

describe('copie d’un compte (010)', () => {
  beforeEach(() => reset());

  it('graine vierge : 0 j, Mémoire vide, Souffle seule', async () => {
    const repo = createLocalPractice({ prefix: accountPrefix('u1'), seed: FRESH_SEED });
    expect(await repo.getStats('2026-10-30')).toEqual(freshStats());
    expect(await repo.getHistory('2026-10-30')).toEqual([]);
    expect(await repo.getAtelier()).toEqual(FRESH_PROGRESS);
  });

  it('préfixes isolés : comptes et appareil ne se voient pas', async () => {
    const a = createLocalPractice({ prefix: accountPrefix('a'), seed: FRESH_SEED });
    const b = createLocalPractice({ prefix: accountPrefix('b'), seed: FRESH_SEED });
    await a.setSettings({ durationSec: 60, level: 5 });
    await a.addHistory({ date: '2026-10-30', topic: 'A', score: 70, seed: 2 });
    expect(await b.getSettings()).toEqual({ durationSec: 120, level: 3 });
    expect(await b.getHistory('2026-10-30')).toEqual([]);
    expect(await localPractice.getSettings()).toEqual({ durationSec: 120, level: 3 });
    expect(await SecureStore.getItemAsync('prise.u.a.practice')).toContain('60');
  });
});

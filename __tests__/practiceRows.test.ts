import { DEFAULT_PROGRESS, FRESH_PROGRESS } from '../src/features/atelier/stations';
import { newId } from '../src/services/id';
import { demoStats, freshStats } from '../src/services/practice';
import {
  fromAtelierRow,
  fromPriseRow,
  fromSettingsRow,
  fromStatsRow,
  toAtelierRow,
  toPriseRow,
  toSettingsRow,
  toStatsRow,
} from '../src/services/practiceRows';

describe('lignes du compte (010)', () => {
  it('statistiques : aller-retour, tics inconnus, ligne illisible ⇒ null', () => {
    const s = demoStats('2026-10-30');
    expect(fromStatsRow(toStatsRow('u', s))).toEqual(s);
    expect(fromStatsRow(toStatsRow('u', freshStats()))).toEqual(freshStats());
    expect(toStatsRow('u', s)).toMatchObject({ user_id: 'u', streak_days: 14, analysed_minutes: 258, tics_change_pct: -62 });
    expect(fromStatsRow(null)).toBeNull();
    expect(fromStatsRow({ streak_days: 2 })).toBeNull();
  });

  it('réglages + préférences : une ligne ; valeurs hors bornes ⇒ null', () => {
    const pair = { settings: { durationSec: 180, level: 4 }, prefs: { hapticCoach: false, faceIdLock: true } } as const;
    expect(toSettingsRow('u', pair)).toMatchObject({ duration_sec: 180, level: 4, haptic_coach: false, face_id_lock: true });
    expect(fromSettingsRow(toSettingsRow('u', pair))).toEqual(pair);
    expect(fromSettingsRow({ ...toSettingsRow('u', pair), duration_sec: 90 })).toBeNull();
    expect(fromSettingsRow({ ...toSettingsRow('u', pair), level: 6 })).toBeNull();
    expect(fromSettingsRow(null)).toBeNull();
  });

  it('Atelier : aller-retour, station inconnue ⇒ null', () => {
    expect(fromAtelierRow(toAtelierRow('u', DEFAULT_PROGRESS))).toEqual(DEFAULT_PROGRESS);
    expect(fromAtelierRow(toAtelierRow('u', FRESH_PROGRESS))).toEqual(FRESH_PROGRESS);
    expect(fromAtelierRow({ ...toAtelierRow('u', FRESH_PROGRESS), selected: 'chant' })).toBeNull();
  });

  it('prise : durée et tics optionnels, sans id ⇒ null', () => {
    const p = { id: newId(), date: '2026-10-30', topic: 'Sujet', score: 82, seed: 4, durationSec: 31, tics: 3 };
    expect(fromPriseRow(toPriseRow('u', p))).toEqual(p);
    const demo = { id: 'x', date: '2026-10-29', topic: 'Démo', score: 84, seed: 3 };
    expect(toPriseRow('u', demo)).toMatchObject({ duration_sec: null, tics: null });
    expect(fromPriseRow(toPriseRow('u', demo))).toEqual(demo);
    expect(fromPriseRow({ date: '2026-10-30' })).toBeNull();
  });

  it('prise : colonnes integer toujours entières (une décimale ferait rejeter l\'envoi, 400)', () => {
    const row = toPriseRow('u', { id: newId(), date: '2026-12-08', topic: 'Sujet', score: 81.6, seed: 3.456, durationSec: 30.4, tics: 2.2 });
    expect(row).toMatchObject({ score: 82, seed: 3, duration_sec: 30, tics: 2 });
    for (const v of [row.score, row.seed, row.duration_sec, row.tics]) expect(Number.isInteger(v)).toBe(true);
  });

  it('identifiant de prise : UUID v4, unique', () => {
    const id = newId();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(newId()).not.toBe(id);
  });
});

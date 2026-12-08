import type { PastPrise } from '../features/atelier/memory';
import { isAtelierProgress, type AtelierProgress } from '../features/atelier/stations';
import {
  DURATIONS,
  isPastPrise,
  isProfileStats,
  type Duration,
  type Level,
  type PracticeSettings,
  type Preferences,
  type ProfileStats,
} from './practice';

// Domaine ⇄ lignes des tables du compte (supabase/migrations/20261030000000_practice.sql). Ligne illisible ⇒ null.

export type StatsRow = { user_id: string; streak_days: number; analysed_minutes: number; tics_change_pct: number | null; done_dates: string[] };
export type SettingsRow = { user_id: string; duration_sec: number; level: number; haptic_coach: boolean; face_id_lock: boolean };
export type AtelierRow = { user_id: string; done: unknown; unlocked: string[]; selected: string };
export type PriseRow = {
  id: string;
  user_id: string;
  date: string;
  topic: string;
  score: number;
  duration_sec: number | null;
  tics: number | null;
  seed: number;
};
export type SettingsPair = { settings: PracticeSettings; prefs: Preferences };

const stamp = () => ({ updated_at: new Date().toISOString() });

export const toStatsRow = (uid: string, s: ProfileStats) => ({
  user_id: uid,
  streak_days: s.streakDays,
  analysed_minutes: s.analysedMinutes,
  tics_change_pct: s.ticsChangePct,
  done_dates: s.doneDates,
  ...stamp(),
});

export function fromStatsRow(r: Partial<StatsRow> | null): ProfileStats | null {
  if (!r) return null;
  const s = {
    streakDays: r.streak_days,
    analysedMinutes: r.analysed_minutes,
    ticsChangePct: r.tics_change_pct ?? null,
    doneDates: r.done_dates,
    seeded: true,
  };
  return isProfileStats(s) ? s : null;
}

export const toSettingsRow = (uid: string, { settings, prefs }: SettingsPair) => ({
  user_id: uid,
  duration_sec: settings.durationSec,
  level: settings.level,
  haptic_coach: prefs.hapticCoach,
  face_id_lock: prefs.faceIdLock,
  ...stamp(),
});

export function fromSettingsRow(r: Partial<SettingsRow> | null): SettingsPair | null {
  if (!r || !DURATIONS.includes(r.duration_sec as Duration) || !Number.isInteger(r.level) || r.level! < 1 || r.level! > 5) return null;
  if (typeof r.haptic_coach !== 'boolean' || typeof r.face_id_lock !== 'boolean') return null;
  return {
    settings: { durationSec: r.duration_sec as Duration, level: r.level as Level },
    prefs: { hapticCoach: r.haptic_coach, faceIdLock: r.face_id_lock },
  };
}

export const toAtelierRow = (uid: string, a: AtelierProgress) => ({
  user_id: uid,
  done: a.done,
  unlocked: a.unlocked,
  selected: a.selected,
  ...stamp(),
});

export function fromAtelierRow(r: Partial<AtelierRow> | null): AtelierProgress | null {
  if (!r) return null;
  const a = { done: r.done, unlocked: r.unlocked, selected: r.selected };
  return isAtelierProgress(a) ? a : null;
}

export const toPriseRow = (uid: string, p: PastPrise & { id: string }): PriseRow => ({
  id: p.id,
  user_id: uid,
  date: p.date,
  topic: p.topic,
  // Colonnes `integer` : une décimale (durée écoulée) ferait rejeter tout l'envoi par PostgREST (400).
  score: Math.round(p.score),
  duration_sec: p.durationSec == null ? null : Math.round(p.durationSec),
  tics: p.tics == null ? null : Math.round(p.tics),
  seed: Math.trunc(p.seed),
});

export function fromPriseRow(r: Partial<PriseRow> | null): PastPrise | null {
  if (!r || typeof r.id !== 'string') return null;
  const p: PastPrise = { id: r.id, date: r.date!, topic: r.topic!, score: r.score!, seed: r.seed! };
  if (r.duration_sec != null) p.durationSec = r.duration_sec;
  if (r.tics != null) p.tics = r.tics;
  return isPastPrise(p) ? p : null;
}

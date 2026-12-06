import * as SecureStore from 'expo-secure-store';
import type { PastPrise } from '../features/atelier/memory';
import { DEFAULT_PROGRESS, FRESH_PROGRESS, isAtelierProgress, type AtelierProgress } from '../features/atelier/stations';
import { newId } from './id';

export type Duration = 60 | 120 | 180;
export type Level = 1 | 2 | 3 | 4 | 5;
export type PracticeSettings = { durationSec: Duration; level: Level };
export type Preferences = { faceIdLock: boolean; hapticCoach: boolean };
export type TopicState = { index: number; date: string }; // date locale YYYY-MM-DD
export type ProfileStats = {
  streakDays: number;
  analysedMinutes: number;
  ticsChangePct: number | null;
  doneDates: string[];
  seeded: true;
};

// Point d'extension (FR-005 / FR-016) : localPractice (appareil) ou SupabasePracticeRepository (compte, 010).
export interface PracticeRepository {
  getSettings(): Promise<PracticeSettings>;
  setSettings(s: PracticeSettings): Promise<void>;
  getPrefs(): Promise<Preferences>;
  setPrefs(p: Preferences): Promise<void>;
  getTopic(): Promise<TopicState | null>;
  setTopic(t: TopicState): Promise<void>;
  getStats(today: string): Promise<ProfileStats>;
  getAtelier(): Promise<AtelierProgress>;
  setAtelier(p: AtelierProgress): Promise<void>;
  getHistory(today: string): Promise<PastPrise[]>;
  /** Prise terminée en tête de Mémoire (008 FR-018). */
  addHistory(p: PastPrise): Promise<void>;
  /** Jour marqué fait : le Sceau se ferme (008 FR-018). */
  markDone(date: string): Promise<void>;
  getPrepSeen(): Promise<boolean>;
  setPrepSeen(): Promise<void>;
  /** Suppression du compte (013 FR-005) : efface toutes les données de pratique de cette copie. */
  reset(): Promise<void>;
}

export const DURATIONS: readonly Duration[] = [60, 120, 180];
export const DEFAULT_SETTINGS: PracticeSettings = { durationSec: 120, level: 3 };
export const DEFAULT_PREFS: Preferences = { faceIdLock: false, hapticCoach: true };

const KEYS = {
  settings: 'practice',
  prefs: 'prefs',
  topic: 'topic',
  stats: 'stats',
  atelier: 'atelier',
  history: 'history',
  prepSeen: 'prepSeen',
} as const;

const HISTORY_MAX = 30;

/** Domaines stockés sous un préfixe (013 : purge par clés connues, SecureStore n'énumère pas). */
export const PRACTICE_DOMAINS = Object.keys(KEYS) as (keyof typeof KEYS)[];

/** Clé SecureStore d'un domaine sous un préfixe (copie d'un compte : `prise.u.<uid>`, 010). */
export const practiceKey = (prefix: string, k: keyof typeof KEYS) => `${prefix}.${KEYS[k]}`;
export const accountPrefix = (uid: string) => `prise.u.${uid}`;

const pad = (n: number) => String(n).padStart(2, '0');

export const localDate = (d: Date = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function addDays(date: string, days: number) {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

/** Valeurs du prototype (spec FR-016) : 6 jours faits avant aujourd'hui. */
export const demoStats = (today: string): ProfileStats => ({
  streakDays: 14,
  analysedMinutes: 258,
  ticsChangePct: -62,
  doneDates: [6, 5, 4, 3, 2, 1].map((n) => addDays(today, -n)),
  seeded: true,
});

/** Mémoire du prototype (007, Assumptions) : Hier 84, puis −6 j 79, −8 j 71 — tant que la Prise ne produit pas de score. */
export const demoHistory = (today: string): PastPrise[] => [
  { date: addDays(today, -1), topic: 'Décrivez votre ville à quelqu’un qui ne la verra jamais.', score: 84, seed: 3 },
  { date: addDays(today, -6), topic: 'Défendez une idée impopulaire que vous croyez juste.', score: 79, seed: 7 },
  { date: addDays(today, -8), topic: 'Convainquez-nous de lire votre livre préféré.', score: 71, seed: 11 },
];

/** Compte neuf (010 FR-005) : rien de fait, évolution des tics inconnue. */
export const freshStats = (): ProfileStats => ({ streakDays: 0, analysedMinutes: 0, ticsChangePct: null, doneDates: [], seeded: true });

export type PracticeSeed = {
  stats: (today: string) => ProfileStats;
  history: (today: string) => PastPrise[];
  atelier: AtelierProgress;
};

export const DEMO_SEED: PracticeSeed = { stats: demoStats, history: demoHistory, atelier: DEFAULT_PROGRESS };
export const FRESH_SEED: PracticeSeed = { stats: freshStats, history: () => [], atelier: FRESH_PROGRESS };

/** Jour fait (010 FR-013) : série +1 si la veille est faite, 1 sinon ; inchangé si déjà fait. */
export function recordDay(s: ProfileStats, date: string): ProfileStats {
  if (s.doneDates.includes(date)) return s;
  const streakDays = s.doneDates.includes(addDays(date, -1)) ? s.streakDays + 1 : 1;
  return { ...s, streakDays, doneDates: [...s.doneDates, date] };
}

/** Durée parlée ajoutée aux minutes analysées (010 FR-014). */
export const addSpoken = (s: ProfileStats, sec: number): ProfileStats =>
  sec > 0 ? { ...s, analysedMinutes: s.analysedMinutes + sec / 60 } : s;

const optionalCount = (v: unknown) => v === undefined || (Number.isFinite(v) && (v as number) >= 0);

export const isPastPrise = (v: unknown): v is PastPrise => {
  const p = v as PastPrise;
  return (
    !!p &&
    typeof p.date === 'string' &&
    typeof p.topic === 'string' &&
    Number.isFinite(p.score) &&
    Number.isFinite(p.seed) &&
    (p.id === undefined || typeof p.id === 'string') &&
    optionalCount(p.durationSec) &&
    optionalCount(p.tics)
  );
};

export const isProfileStats = (v: unknown): v is ProfileStats => {
  const s = v as ProfileStats;
  return (
    !!s &&
    s.seeded === true &&
    Number.isFinite(s.streakDays) &&
    Number.isFinite(s.analysedMinutes) &&
    (s.ticsChangePct === null || Number.isFinite(s.ticsChangePct)) &&
    Array.isArray(s.doneDates) &&
    s.doneDates.every((d) => typeof d === 'string')
  );
};

async function read<T>(key: string): Promise<T | null> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

const write = (key: string, value: unknown) => SecureStore.setItemAsync(key, JSON.stringify(value));

const isDuration = (v: unknown): v is Duration => DURATIONS.includes(v as Duration);
const isLevel = (v: unknown): v is Level => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5;

// Stockage sur l'appareil, sous un préfixe : `prise` (démo, hors compte) ou `prise.u.<uid>` (copie d'un compte, 010).
export function createLocalPractice({ prefix = 'prise', seed = DEMO_SEED }: { prefix?: string; seed?: PracticeSeed } = {}) {
  const key = (k: keyof typeof KEYS) => practiceKey(prefix, k);
  const repo: PracticeRepository = {
    async getSettings() {
      const s = await read<Partial<PracticeSettings>>(key('settings'));
      if (!s || !isDuration(s.durationSec) || !isLevel(s.level)) return DEFAULT_SETTINGS;
      return { durationSec: s.durationSec, level: s.level };
    },
    setSettings: (s) => write(key('settings'), s),
    async getPrefs() {
      const p = await read<Partial<Preferences>>(key('prefs'));
      return {
        faceIdLock: typeof p?.faceIdLock === 'boolean' ? p.faceIdLock : DEFAULT_PREFS.faceIdLock,
        hapticCoach: typeof p?.hapticCoach === 'boolean' ? p.hapticCoach : DEFAULT_PREFS.hapticCoach,
      };
    },
    setPrefs: (p) => write(key('prefs'), p),
    async getTopic() {
      const t = await read<TopicState>(key('topic'));
      return t && Number.isInteger(t.index) && typeof t.date === 'string' ? t : null;
    },
    setTopic: (t) => write(key('topic'), t),
    async getStats(today) {
      const s = await read<unknown>(key('stats'));
      if (isProfileStats(s)) return s;
      const seeded = seed.stats(today);
      await write(key('stats'), seeded);
      return seeded;
    },
    async getAtelier() {
      const p = await read<unknown>(key('atelier'));
      return isAtelierProgress(p) ? p : seed.atelier;
    },
    setAtelier: (p) => write(key('atelier'), p),
    async getHistory(today) {
      const h = await read<unknown>(key('history'));
      if (Array.isArray(h) && h.every(isPastPrise)) return h;
      const seeded = seed.history(today);
      await write(key('history'), seeded);
      return seeded;
    },
    async addHistory(p) {
      const h = await repo.getHistory(p.date);
      await write(key('history'), [{ ...p, id: p.id ?? newId() }, ...h].slice(0, HISTORY_MAX));
      if (p.durationSec) await write(key('stats'), addSpoken(await repo.getStats(p.date), p.durationSec));
    },
    async markDone(date) {
      const s = await repo.getStats(date);
      const next = recordDay(s, date);
      if (next !== s) await write(key('stats'), next);
    },
    getPrepSeen: async () => (await read<boolean>(key('prepSeen'))) === true,
    setPrepSeen: () => write(key('prepSeen'), true),
    async reset() {
      for (const k of PRACTICE_DOMAINS) await SecureStore.deleteItemAsync(key(k));
    },
  };
  return repo;
}

export const localPractice: PracticeRepository = createLocalPractice();

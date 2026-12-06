import {
  addSpoken,
  DEFAULT_PREFS,
  DEFAULT_SETTINGS,
  demoHistory,
  demoStats,
  recordDay,
  type PracticeRepository,
  type PracticeSettings,
  type Preferences,
  type ProfileStats,
  type TopicState,
} from '../src/services/practice';
import type { PastPrise } from '../src/features/atelier/memory';
import { DEFAULT_PROGRESS, type AtelierProgress } from '../src/features/atelier/stations';

export function memoryPractice(
  init: {
    settings?: PracticeSettings;
    prefs?: Preferences;
    topic?: TopicState | null;
    stats?: ProfileStats;
    atelier?: AtelierProgress;
    history?: PastPrise[];
  } = {},
) {
  const state = {
    settings: init.settings ?? DEFAULT_SETTINGS,
    prefs: init.prefs ?? DEFAULT_PREFS,
    topic: init.topic ?? null,
    stats: init.stats ?? null as ProfileStats | null,
    atelier: init.atelier ?? DEFAULT_PROGRESS,
    history: init.history ?? null as PastPrise[] | null,
    prepSeen: false,
    resets: 0,
  };
  const practice: PracticeRepository = {
    getSettings: async () => state.settings,
    setSettings: async (s) => void (state.settings = s),
    getPrefs: async () => state.prefs,
    setPrefs: async (p) => void (state.prefs = p),
    getTopic: async () => state.topic,
    setTopic: async (t) => void (state.topic = t),
    getStats: async (today) => (state.stats ??= demoStats(today)),
    getAtelier: async () => state.atelier,
    setAtelier: async (p) => void (state.atelier = p),
    getHistory: async (today) => (state.history ??= demoHistory(today)),
    addHistory: async (p) => {
      state.history = [{ ...p, id: p.id ?? `mem-${(state.history ?? []).length}` }, ...(state.history ?? demoHistory(p.date))];
      if (p.durationSec) state.stats = addSpoken(state.stats ?? demoStats(p.date), p.durationSec);
    },
    markDone: async (date) => void (state.stats = recordDay(state.stats ?? demoStats(date), date)),
    getPrepSeen: async () => state.prepSeen,
    setPrepSeen: async () => void (state.prepSeen = true),
    reset: async () => {
      Object.assign(state, {
        settings: DEFAULT_SETTINGS,
        prefs: DEFAULT_PREFS,
        topic: null,
        stats: null,
        atelier: DEFAULT_PROGRESS,
        history: [],
        prepSeen: false,
        resets: state.resets + 1,
      });
    },
  };
  return { practice, state };
}

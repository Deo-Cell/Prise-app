import * as SecureStore from 'expo-secure-store';
import type { PastPrise } from '../src/features/atelier/memory';
import { DEFAULT_PROGRESS, FRESH_PROGRESS, type AtelierProgress } from '../src/features/atelier/stations';
import { freshStats, localPractice, type ProfileStats } from '../src/services/practice';
import type { PracticeRemote } from '../src/services/practiceRemote';
import type { SettingsPair } from '../src/services/practiceRows';
import { SupabasePracticeRepository } from '../src/services/syncedPractice';

const reset = (SecureStore as unknown as { __reset: () => void }).__reset;
const TODAY = '2026-10-30';

// Compte distant en mémoire ; `offline` fait échouer chaque appel, `hang` bloque le tirage.
function fakeRemote() {
  const db = {
    stats: new Map<string, ProfileStats>(),
    settings: new Map<string, SettingsPair>(),
    atelier: new Map<string, AtelierProgress>(),
    prises: new Map<string, PastPrise & { uid: string }>(),
  };
  const net = { offline: false, hang: false };
  const guard = async () => {
    if (net.offline) throw new Error('offline');
  };
  const remote: PracticeRemote = {
    async pull(uid) {
      if (net.hang) return new Promise(() => undefined);
      await guard();
      const history = [...db.prises.values()]
        .filter((p) => p.uid === uid)
        .map(({ uid: _u, ...p }) => p)
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      return { stats: db.stats.get(uid) ?? null, settings: db.settings.get(uid) ?? null, atelier: db.atelier.get(uid) ?? null, history };
    },
    pushStats: async (uid, s) => void (await guard(), db.stats.set(uid, s)),
    pushSettings: async (uid, settings, prefs) => void (await guard(), db.settings.set(uid, { settings, prefs })),
    pushAtelier: async (uid, a) => void (await guard(), db.atelier.set(uid, a)),
    async pushHistory(uid, prises) {
      await guard();
      prises.forEach((p) => p.id && db.prises.set(p.id, { ...p, uid }));
    },
  };
  return { remote, db, net };
}

const make = (remote: PracticeRemote, uid = 'u1', timeoutMs = 5_000) =>
  new SupabasePracticeRepository({ uid, remote, device: localPractice, timeoutMs, today: () => TODAY });

const prise = (date: string, score = 80): PastPrise => ({ date, topic: `Sujet ${date}`, score, seed: 2, durationSec: 60, tics: 1 });

describe('SupabasePracticeRepository (010)', () => {
  beforeEach(() => reset());

  describe('US1 — retrouver sa pratique', () => {
    it('appareil vierge : attend le tirage puis sert les données du compte', async () => {
      const { remote, db } = fakeRemote();
      const stats: ProfileStats = { streakDays: 9, analysedMinutes: 40, ticsChangePct: -20, doneDates: ['2026-10-29'], seeded: true };
      db.stats.set('u1', stats);
      db.settings.set('u1', { settings: { durationSec: 60, level: 5 }, prefs: { hapticCoach: false, faceIdLock: true } });
      db.atelier.set('u1', DEFAULT_PROGRESS);
      db.prises.set('p1', { id: 'p1', ...prise('2026-10-29'), uid: 'u1' });
      const repo = make(remote);
      expect(await repo.getStats(TODAY)).toEqual(stats);
      expect(await repo.getSettings()).toEqual({ durationSec: 60, level: 5 });
      expect(await repo.getPrefs()).toEqual({ hapticCoach: false, faceIdLock: true });
      expect(await repo.getAtelier()).toEqual(DEFAULT_PROGRESS);
      expect((await repo.getHistory(TODAY)).map((p) => p.id)).toEqual(['p1']);
    });

    it('compte neuf : état vierge, aucune valeur de démo écrite dans le compte', async () => {
      const { remote, db } = fakeRemote();
      const repo = make(remote);
      expect(await repo.getStats(TODAY)).toEqual(freshStats());
      expect(await repo.getHistory(TODAY)).toEqual([]);
      expect(await repo.getAtelier()).toEqual(FRESH_PROGRESS);
      await repo.sync();
      expect(db.stats.size + db.settings.size + db.atelier.size + db.prises.size).toBe(0);
    });

    it('réglages, préférences et Atelier envoyés au compte', async () => {
      const { remote, db } = fakeRemote();
      const repo = make(remote);
      await repo.setSettings({ durationSec: 180, level: 4 });
      await repo.setPrefs({ hapticCoach: false, faceIdLock: true });
      await repo.setAtelier({ ...FRESH_PROGRESS, done: { ...FRESH_PROGRESS.done, souffle: 1 } });
      await repo.sync();
      expect(db.settings.get('u1')).toEqual({ settings: { durationSec: 180, level: 4 }, prefs: { hapticCoach: false, faceIdLock: true } });
      expect(db.atelier.get('u1')?.done.souffle).toBe(1);
    });

    it('deux comptes sur l’appareil : aucun ne voit l’autre', async () => {
      const { remote } = fakeRemote();
      const a = make(remote, 'a');
      const b = make(remote, 'b');
      await a.addHistory(prise(TODAY));
      await a.setSettings({ durationSec: 60, level: 1 });
      await a.sync();
      expect(await b.getHistory(TODAY)).toEqual([]);
      expect(await b.getSettings()).toEqual({ durationSec: 120, level: 3 });
    });

    it('sujet du jour et Méthode PREP vue restent sur l’appareil', async () => {
      const { remote } = fakeRemote();
      const repo = make(remote);
      await repo.setTopic({ index: 4, date: TODAY });
      await repo.setPrepSeen();
      expect(await localPractice.getTopic()).toEqual({ index: 4, date: TODAY });
      expect(await localPractice.getPrepSeen()).toBe(true);
    });
  });

  describe('US2 — fin de prise', () => {
    it('prise + jour fait : Mémoire, série et minutes, une seule ligne malgré les renvois', async () => {
      const { remote, db } = fakeRemote();
      const repo = make(remote);
      await repo.addHistory(prise(TODAY, 82));
      await repo.markDone(TODAY);
      expect((await repo.getHistory(TODAY))[0]).toMatchObject({ score: 82, durationSec: 60, tics: 1, id: expect.any(String) });
      expect(await repo.getStats(TODAY)).toMatchObject({ streakDays: 1, analysedMinutes: 1, doneDates: [TODAY] });
      await repo.sync();
      await repo.sync();
      expect(db.prises.size).toBe(1);
      expect(db.stats.get('u1')).toMatchObject({ streakDays: 1, doneDates: [TODAY] });
    });
  });

  describe('US3 — hors ligne', () => {
    it('écriture immédiate hors ligne, envoyée au redémarrage sans doublon', async () => {
      const { remote, db, net } = fakeRemote();
      const repo = make(remote);
      await repo.ready();
      net.offline = true;
      await repo.addHistory(prise(TODAY));
      await repo.markDone(TODAY);
      await repo.sync();
      expect(await repo.getHistory(TODAY)).toHaveLength(1);
      expect(db.prises.size).toBe(0);

      net.offline = false;
      const restarted = make(remote);
      await restarted.ready();
      await restarted.sync();
      expect(db.prises.size).toBe(1);
      expect(db.stats.get('u1')?.doneDates).toEqual([TODAY]);
      await restarted.sync();
      expect(db.prises.size).toBe(1);
    });

    it('le tirage n’écrase pas une modification en attente ; sinon l’état du compte l’emporte', async () => {
      const { remote, db, net } = fakeRemote();
      const repo = make(remote);
      await repo.ready();
      net.offline = true;
      const mine = { ...FRESH_PROGRESS, selected: 'souffle' as const, done: { ...FRESH_PROGRESS.done, souffle: 2 } };
      await repo.setAtelier(mine);
      db.atelier.set('u1', DEFAULT_PROGRESS); // autre appareil, plus ancien
      db.settings.set('u1', { settings: { durationSec: 60, level: 2 }, prefs: { hapticCoach: true, faceIdLock: false } });
      net.offline = false;
      await repo.sync();
      expect(await repo.getAtelier()).toEqual(mine);
      expect(db.atelier.get('u1')).toEqual(mine);
      expect(await repo.getSettings()).toEqual({ durationSec: 60, level: 2 });
    });

    it('copie déjà synchronisée : lecture sans attendre le réseau', async () => {
      const { remote, net } = fakeRemote();
      const first = make(remote);
      await first.setSettings({ durationSec: 60, level: 2 });
      await first.sync();
      net.hang = true;
      const restarted = make(remote);
      expect(await restarted.getSettings()).toEqual({ durationSec: 60, level: 2 });
    });

    it('appareil vierge, service muet : attente bornée puis état vierge', async () => {
      const { remote, net } = fakeRemote();
      net.hang = true;
      const repo = make(remote, 'u1', 10);
      expect(await repo.getStats(TODAY)).toEqual(freshStats());
    });
  });
});

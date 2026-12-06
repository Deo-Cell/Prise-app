import * as SecureStore from 'expo-secure-store';
import type { PastPrise } from '../features/atelier/memory';
import type { AtelierProgress } from '../features/atelier/stations';
import {
  accountPrefix,
  createLocalPractice,
  FRESH_SEED,
  localDate,
  practiceKey,
  PRACTICE_DOMAINS,
  type PracticeRepository,
  type PracticeSettings,
  type Preferences,
} from './practice';
import type { PracticeRemote, RemoteSnapshot } from './practiceRemote';
import type { SyncStatus } from './syncStatus';

type Domain = 'stats' | 'settings' | 'atelier' | 'history';
const DOMAINS: readonly Domain[] = ['stats', 'settings', 'atelier', 'history'];

export const FIRST_PULL_TIMEOUT_MS = 5_000;

function within(p: Promise<void>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, ms);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}

type Options = {
  uid: string;
  remote: PracticeRemote;
  device: PracticeRepository;
  timeoutMs?: number;
  today?: () => string;
  /** Statut hors ligne partagé (013 FR-009) : chaque passe rapporte son succès ou son échec. */
  status?: SyncStatus;
};

// Données de pratique d'un compte, local d'abord (010 R1–R3) : lectures sur la copie de l'appareil,
// écritures copiées puis envoyées sans attendre ; domaines en attente persistés et renvoyés à la synchronisation suivante.
export class SupabasePracticeRepository implements PracticeRepository {
  private readonly uid: string;
  private readonly remote: PracticeRemote;
  private readonly device: PracticeRepository;
  private readonly cache: PracticeRepository;
  private readonly prefix: string;
  private readonly timeoutMs: number;
  private readonly today: () => string;
  private readonly status: SyncStatus | null;

  /** Compte supprimé (013) : plus aucune écriture locale ni distante. */
  private closed = false;
  private dirty: Set<Domain> | null = null;
  private readonly gen: Record<Domain, number> = { stats: 0, settings: 0, atelier: 0, history: 0 };
  private tail: Promise<unknown> = Promise.resolve();
  private running: Promise<void> | null = null;
  private queued: { pull: boolean } | null = null;
  private readyP: Promise<void> | null = null;

  constructor({ uid, remote, device, timeoutMs = FIRST_PULL_TIMEOUT_MS, today = localDate, status }: Options) {
    this.uid = uid;
    this.remote = remote;
    this.device = device;
    this.prefix = accountPrefix(uid);
    this.cache = createLocalPractice({ prefix: this.prefix, seed: FRESH_SEED });
    this.timeoutMs = timeoutMs;
    this.today = today;
    this.status = status ?? null;
  }

  /** Copie déjà synchronisée ⇒ immédiat (synchronisation en arrière-plan) ; appareil vierge ⇒ attente ≤ 5 s (FR-008). */
  ready(): Promise<void> {
    this.readyP ??= (async () => {
      await this.loadDirty();
      const synced = await SecureStore.getItemAsync(`${this.prefix}.syncedAt`);
      const s = this.sync();
      if (!synced) await within(s, this.timeoutMs);
    })();
    return this.readyP;
  }

  /** Envoie les domaines en attente puis récupère l'état du compte (FR-010). Ne rejette jamais. */
  sync(): Promise<void> {
    return this.run(true);
  }

  async getSettings() {
    await this.ready();
    return this.cache.getSettings();
  }
  setSettings(s: PracticeSettings) {
    return this.mutate(['settings'], () => this.cache.setSettings(s));
  }
  async getPrefs() {
    await this.ready();
    return this.cache.getPrefs();
  }
  setPrefs(p: Preferences) {
    return this.mutate(['settings'], () => this.cache.setPrefs(p));
  }
  async getStats(today: string) {
    await this.ready();
    return this.cache.getStats(today);
  }
  async getAtelier() {
    await this.ready();
    return this.cache.getAtelier();
  }
  setAtelier(p: AtelierProgress) {
    return this.mutate(['atelier'], () => this.cache.setAtelier(p));
  }
  async getHistory(today: string) {
    await this.ready();
    return this.cache.getHistory(today);
  }
  async addHistory(p: PastPrise) {
    await this.ready();
    return this.mutate(['history', 'stats'], () => this.cache.addHistory(p));
  }
  async markDone(date: string) {
    await this.ready();
    return this.mutate(['stats'], () => this.cache.markDone(date));
  }

  // Sujet du jour et Méthode PREP vue : propres à l'appareil (FR-006).
  getTopic() {
    return this.device.getTopic();
  }
  setTopic(t: Parameters<PracticeRepository['setTopic']>[0]) {
    return this.device.setTopic(t);
  }
  getPrepSeen() {
    return this.device.getPrepSeen();
  }
  setPrepSeen() {
    return this.device.setPrepSeen();
  }

  /** Purge de la copie du compte (013 FR-005) : file fermée, passe en cours attendue (≤ délai), clés effacées. */
  async reset() {
    this.closed = true;
    if (this.running) await within(this.running, this.timeoutMs);
    await within(this.tail.then(() => undefined), this.timeoutMs);
    const keys = [...PRACTICE_DOMAINS.map((k) => practiceKey(this.prefix, k)), `${this.prefix}.dirty`, `${this.prefix}.syncedAt`];
    for (const k of keys) await SecureStore.deleteItemAsync(k);
    this.dirty = new Set();
  }

  private async loadDirty() {
    if (!this.dirty) {
      let saved: unknown = null;
      try {
        saved = JSON.parse((await SecureStore.getItemAsync(`${this.prefix}.dirty`)) ?? 'null');
      } catch {
        saved = null;
      }
      this.dirty ??= new Set(Array.isArray(saved) ? saved.filter((d): d is Domain => DOMAINS.includes(d)) : []);
    }
    return this.dirty;
  }

  private saveDirty() {
    return SecureStore.setItemAsync(`${this.prefix}.dirty`, JSON.stringify([...this.dirty!]));
  }

  // File série des mutations de la copie : une écriture et un tirage ne s'entrelacent jamais (R3).
  private serial<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.tail.then(fn);
    this.tail = next.catch(() => undefined);
    return next;
  }

  private async mutate(domains: Domain[], write: () => Promise<void>) {
    await this.serial(async () => {
      const dirty = await this.loadDirty();
      for (const d of domains) {
        dirty.add(d);
        this.gen[d] += 1;
      }
      await this.saveDirty();
      await write();
    });
    void this.run(false);
  }

  private run(pull: boolean): Promise<void> {
    this.queued = { pull: pull || !!this.queued?.pull };
    this.running ??= (async () => {
      while (this.queued) {
        const q = this.queued;
        this.queued = null;
        await this.pass(q.pull).then(
          () => !this.closed && this.status?.report(true),
          () => !this.closed && this.status?.report(false),
        );
      }
      this.running = null;
    })();
    return this.running;
  }

  private async pass(pull: boolean) {
    if (this.closed) return;
    const dirty = await this.loadDirty();
    for (const d of DOMAINS) {
      if (!dirty.has(d)) continue;
      const g = this.gen[d];
      await this.push(d);
      if (this.closed) return;
      if (this.gen[d] === g) {
        dirty.delete(d);
        await this.saveDirty();
      }
    }
    if (!pull) return;
    const snap = await this.remote.pull(this.uid);
    if (this.closed) return;
    await this.serial(() => (this.closed ? Promise.resolve() : this.apply(snap, dirty)));
    if (!this.closed) await SecureStore.setItemAsync(`${this.prefix}.syncedAt`, new Date().toISOString());
  }

  private async push(d: Domain) {
    const today = this.today();
    if (d === 'stats') return this.remote.pushStats(this.uid, await this.cache.getStats(today));
    if (d === 'settings') return this.remote.pushSettings(this.uid, await this.cache.getSettings(), await this.cache.getPrefs());
    if (d === 'atelier') return this.remote.pushAtelier(this.uid, await this.cache.getAtelier());
    return this.remote.pushHistory(this.uid, await this.cache.getHistory(today));
  }

  // Une modification en attente n'est jamais écrasée par l'état distant (FR-010).
  private async apply(snap: RemoteSnapshot, dirty: Set<Domain>) {
    const put = (k: Parameters<typeof practiceKey>[1], v: unknown) => SecureStore.setItemAsync(practiceKey(this.prefix, k), JSON.stringify(v));
    if (!dirty.has('stats') && snap.stats) await put('stats', snap.stats);
    if (!dirty.has('settings') && snap.settings) {
      await put('settings', snap.settings.settings);
      await put('prefs', snap.settings.prefs);
    }
    if (!dirty.has('atelier') && snap.atelier) await put('atelier', snap.atelier);
    if (!dirty.has('history')) await put('history', snap.history);
  }
}

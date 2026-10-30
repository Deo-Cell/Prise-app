import type { SupabaseClient } from '@supabase/supabase-js';
import { FRESH_PROGRESS } from '../src/features/atelier/stations';
import { freshStats } from '../src/services/practice';
import { supabaseRemote } from '../src/services/practiceRemote';

type Call = [string, string, ...unknown[]];

// Faux client PostgREST : enregistre table, filtres et upserts ; `error` simule une panne du service.
function fakeClient(rows: Record<string, unknown[]>, error: { message: string } | null = null) {
  const calls: Call[] = [];
  const from = (table: string) => {
    const b = {
      select: () => b,
      eq: (c: string, v: unknown) => (calls.push(['eq', table, c, v]), b),
      order: (c: string, o: unknown) => (calls.push(['order', table, c, o]), b),
      limit: (n: number) => (calls.push(['limit', table, n]), b),
      maybeSingle: () => Promise.resolve({ data: error ? null : (rows[table]?.[0] ?? null), error }),
      then: (ok: (v: unknown) => unknown, ko?: (e: unknown) => unknown) =>
        Promise.resolve({ data: error ? null : (rows[table] ?? []), error }).then(ok, ko),
      upsert: (r: unknown, o?: unknown) => (calls.push(['upsert', table, r, o]), Promise.resolve({ data: null, error })),
    };
    return b;
  };
  return { client: { from } as unknown as SupabaseClient, calls };
}

describe('supabaseRemote (010)', () => {
  it('pull : lignes du compte uniquement, 30 prises les plus récentes, lignes illisibles ignorées', async () => {
    const { client, calls } = fakeClient({
      user_stats: [{ user_id: 'u', streak_days: 3, analysed_minutes: 12.5, tics_change_pct: null, done_dates: ['2026-10-30'] }],
      user_settings: [{ user_id: 'u', duration_sec: 60, level: 2, haptic_coach: true, face_id_lock: false }],
      atelier_progress: [],
      prises: [
        { id: 'a', user_id: 'u', date: '2026-10-30', topic: 'T', score: 80, duration_sec: 40, tics: 2, seed: 1 },
        { id: 'b', user_id: 'u', date: 'oops' },
      ],
    });
    const snap = await supabaseRemote(client).pull('u');
    expect(snap.stats).toEqual({ streakDays: 3, analysedMinutes: 12.5, ticsChangePct: null, doneDates: ['2026-10-30'], seeded: true });
    expect(snap.settings).toEqual({ settings: { durationSec: 60, level: 2 }, prefs: { hapticCoach: true, faceIdLock: false } });
    expect(snap.atelier).toBeNull();
    expect(snap.history).toEqual([{ id: 'a', date: '2026-10-30', topic: 'T', score: 80, seed: 1, durationSec: 40, tics: 2 }]);
    for (const t of ['user_stats', 'user_settings', 'atelier_progress', 'prises']) expect(calls).toContainEqual(['eq', t, 'user_id', 'u']);
    expect(calls).toContainEqual(['order', 'prises', 'date', { ascending: false }]);
    expect(calls).toContainEqual(['limit', 'prises', 30]);
  });

  it('push : upsert par compte ; prises idempotentes (on conflict id), sans id ignorées', async () => {
    const { client, calls } = fakeClient({});
    const remote = supabaseRemote(client);
    await remote.pushStats('u', freshStats());
    await remote.pushSettings('u', { durationSec: 120, level: 3 }, { hapticCoach: true, faceIdLock: false });
    await remote.pushAtelier('u', FRESH_PROGRESS);
    await remote.pushHistory('u', [
      { id: 'a', date: '2026-10-30', topic: 'T', score: 80, seed: 1 },
      { date: '2026-10-29', topic: 'Démo', score: 84, seed: 3 },
    ]);
    await remote.pushHistory('u', [{ date: '2026-10-29', topic: 'Démo', score: 84, seed: 3 }]);
    const upserts = calls.filter((c) => c[0] === 'upsert');
    expect(upserts.map((c) => c[1])).toEqual(['user_stats', 'user_settings', 'atelier_progress', 'prises']);
    expect(upserts[0][2]).toMatchObject({ user_id: 'u', streak_days: 0 });
    expect(upserts[3][2]).toEqual([expect.objectContaining({ id: 'a', user_id: 'u' })]);
    expect(upserts[3][3]).toEqual({ onConflict: 'id' });
  });

  it('erreur du service ⇒ rejet', async () => {
    const remote = supabaseRemote(fakeClient({}, { message: 'offline' }).client);
    await expect(remote.pull('u')).rejects.toThrow('offline');
    await expect(remote.pushStats('u', freshStats())).rejects.toThrow('offline');
  });
});

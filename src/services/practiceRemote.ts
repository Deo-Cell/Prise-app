import type { SupabaseClient } from '@supabase/supabase-js';
import type { PastPrise } from '../features/atelier/memory';
import type { AtelierProgress } from '../features/atelier/stations';
import type { PracticeSettings, Preferences, ProfileStats } from './practice';
import {
  fromAtelierRow,
  fromPriseRow,
  fromSettingsRow,
  fromStatsRow,
  toAtelierRow,
  toPriseRow,
  toSettingsRow,
  toStatsRow,
  type SettingsPair,
} from './practiceRows';

export type RemoteSnapshot = {
  stats: ProfileStats | null;
  settings: SettingsPair | null;
  atelier: AtelierProgress | null;
  history: PastPrise[];
};

// Données de pratique du compte (010 contracts) : rejette dès que le service répond une erreur.
export interface PracticeRemote {
  pull(uid: string): Promise<RemoteSnapshot>;
  pushStats(uid: string, s: ProfileStats): Promise<void>;
  pushSettings(uid: string, settings: PracticeSettings, prefs: Preferences): Promise<void>;
  pushAtelier(uid: string, a: AtelierProgress): Promise<void>;
  pushHistory(uid: string, prises: readonly PastPrise[]): Promise<void>;
}

export const REMOTE_HISTORY_MAX = 30;

type Result<T> = { data: T; error: { message: string } | null };

function unwrap<T>({ data, error }: Result<T>): T {
  if (error) throw new Error(error.message);
  return data;
}

export function supabaseRemote(client: Pick<SupabaseClient, 'from'>): PracticeRemote {
  const one = (table: string, uid: string) => client.from(table).select('*').eq('user_id', uid).maybeSingle();
  const upsert = async (table: string, row: object) => void unwrap(await client.from(table).upsert(row));

  return {
    async pull(uid) {
      const [stats, settings, atelier, prises] = await Promise.all([
        one('user_stats', uid),
        one('user_settings', uid),
        one('atelier_progress', uid),
        client
          .from('prises')
          .select('*')
          .eq('user_id', uid)
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(REMOTE_HISTORY_MAX),
      ]);
      return {
        stats: fromStatsRow(unwrap(stats)),
        settings: fromSettingsRow(unwrap(settings)),
        atelier: fromAtelierRow(unwrap(atelier)),
        history: (unwrap(prises) ?? []).map(fromPriseRow).filter((p): p is PastPrise => p !== null),
      };
    },
    pushStats: (uid, s) => upsert('user_stats', toStatsRow(uid, s)),
    pushSettings: (uid, settings, prefs) => upsert('user_settings', toSettingsRow(uid, { settings, prefs })),
    pushAtelier: (uid, a) => upsert('atelier_progress', toAtelierRow(uid, a)),
    async pushHistory(uid, prises) {
      const rows = prises.filter((p): p is PastPrise & { id: string } => !!p.id).map((p) => toPriseRow(uid, p));
      if (rows.length) unwrap(await client.from('prises').upsert(rows, { onConflict: 'id' }));
    },
  };
}

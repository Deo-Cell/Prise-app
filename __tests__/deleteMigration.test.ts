import fs from 'fs';
import path from 'path';

// 013 FR-003 / SECURITY.md : preuve statique des migrations (RLS par table, cascade, RPC de suppression).
const DIR = path.join(__dirname, '..', 'supabase', 'migrations');
const sql = (name: string) => fs.readFileSync(path.join(DIR, name), 'utf8').replace(/\s+/g, ' ').toLowerCase();
const TABLES = ['user_stats', 'user_settings', 'atelier_progress', 'prises'];

describe('migrations Supabase', () => {
  const practice = sql('20261030000000_practice.sql');
  const del = sql('20261206000000_delete_account.sql');

  it.each(TABLES)('%s : lignes supprimées avec le compte (on delete cascade)', (table) => {
    const def = practice.slice(practice.indexOf(`create table if not exists public.${table}`));
    expect(def.slice(0, def.indexOf(');'))).toContain('references auth.users (id) on delete cascade');
  });

  it('RLS activée et politique « own rows » sur les 4 tables', () => {
    expect(practice).toContain(`array['user_stats', 'user_settings', 'atelier_progress', 'prises']`);
    expect(practice).toContain('enable row level security');
    expect(practice).toContain('to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)');
  });

  it('delete_own_account : security definer, search_path figé, appel anonyme refusé', () => {
    expect(del).toContain('create or replace function public.delete_own_account()');
    expect(del).toContain('security definer');
    expect(del).toContain('set search_path = public');
    expect(del).toContain('if uid is null then raise exception');
    expect(del).toContain('delete from auth.users where id = uid');
  });

  it('delete_own_account : exécutable par authenticated seulement', () => {
    expect(del).toContain('revoke all on function public.delete_own_account() from public');
    expect(del).toContain('revoke all on function public.delete_own_account() from anon');
    expect(del).toContain('grant execute on function public.delete_own_account() to authenticated');
  });
});

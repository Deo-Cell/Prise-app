-- Droits de table du rôle `authenticated` (preuve RLS, 2026-12-08) : Supabase n'accorde plus automatiquement
-- les droits sur les nouvelles tables de `public`. Sans eux, la RLS ne s'applique même pas : « permission denied ».
-- La RLS (politique « own rows ») reste la seule barrière entre comptes ; `anon` n'a aucun droit.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.user_stats, public.user_settings, public.atelier_progress, public.prises to authenticated;
revoke all on public.user_stats, public.user_settings, public.atelier_progress, public.prises from anon;

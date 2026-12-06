-- 013 — Suppression du compte par son propriétaire (FR-003).
-- Supprime l'utilisateur Auth courant ; `on delete cascade` (010) efface user_stats, user_settings,
-- atelier_progress et prises. Aucune clé service_role côté app : la fonction s'exécute avec les droits de son
-- propriétaire, mais ne touche que la ligne `auth.uid()`.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
revoke all on function public.delete_own_account() from anon;
grant execute on function public.delete_own_account() to authenticated;

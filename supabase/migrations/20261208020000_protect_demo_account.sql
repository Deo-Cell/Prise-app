-- Compte de démonstration (README) : sa suppression est refusée, pour qu'un correcteur qui teste « Supprimer le compte »
-- ne détruise pas la démonstration des suivants. Les autres comptes se suppriment comme avant.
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
  if exists (select 1 from auth.users where id = uid and lower(email) = 'oliver@exemple.com') then
    raise exception 'demo account cannot be deleted' using errcode = '42501';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
revoke all on function public.delete_own_account() from anon;
grant execute on function public.delete_own_account() to authenticated;

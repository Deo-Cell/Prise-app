-- Tables d'un ancien prototype (profiles, speeches, station_progress), jamais créées par ces migrations
-- et jamais lues ni écrites par l'app : elles sont remplacées par user_settings / user_stats, prises et atelier_progress.
-- Garde-fou : la migration échoue, sans rien supprimer, si l'une de ces tables contient des lignes.
do $$
declare t text; n bigint;
begin
  foreach t in array array['speeches', 'station_progress', 'profiles'] loop
    if to_regclass(format('public.%I', t)) is not null then
      execute format('select count(*) from public.%I', t) into n;
      if n > 0 then
        raise exception 'public.% contient % ligne(s) : suppression refusée', t, n;
      end if;
    end if;
  end loop;
end $$;

-- Sans CASCADE : une dépendance inattendue fait échouer la migration plutôt que d'être supprimée en silence.
drop table if exists public.speeches;
drop table if exists public.station_progress;
drop table if exists public.profiles;

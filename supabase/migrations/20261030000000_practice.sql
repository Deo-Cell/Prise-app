-- 010 — Données de pratique par compte (FR-003, FR-004). Une ligne par utilisateur, sauf `prises`.

create table if not exists public.user_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  streak_days integer not null default 0 check (streak_days >= 0),
  analysed_minutes real not null default 0 check (analysed_minutes >= 0),
  tics_change_pct integer,
  done_dates date[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  duration_sec integer not null default 120 check (duration_sec in (60, 120, 180)),
  level integer not null default 3 check (level between 1 and 5),
  haptic_coach boolean not null default true,
  face_id_lock boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.atelier_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  done jsonb not null,
  unlocked text[] not null,
  selected text not null,
  updated_at timestamptz not null default now()
);

-- `id` fourni par l'appareil : renvoi idempotent (FR-011).
create table if not exists public.prises (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  topic text not null,
  score integer not null check (score between 0 and 100),
  duration_sec integer check (duration_sec >= 0),
  tics integer check (tics >= 0),
  seed integer not null,
  created_at timestamptz not null default now()
);

create index if not exists prises_user_date on public.prises (user_id, date desc, created_at desc);

-- Chaque compte ne lit et n'écrit que ses lignes (FR-004, SC-006).
do $$
declare t text;
begin
  foreach t in array array['user_stats', 'user_settings', 'atelier_progress', 'prises'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      t
    );
  end loop;
end $$;

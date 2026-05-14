-- =====================================================================
-- 0004_gamification.sql
-- Shields, XP boost, daily quests, reflexiones diarias.
-- Seguro: solo añade columnas / tablas si no existen.
-- =====================================================================

alter table public.profiles
  add column if not exists streak_shields  int         default 0,
  add column if not exists xp_boost_until  timestamptz,
  add column if not exists sound_on        boolean     default true,
  add column if not exists last_login      date;

create table if not exists public.daily_quests (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  date       date not null default current_date,
  quests     jsonb not null,
  completed  int  default 0,
  primary key (user_id, date)
);

create index if not exists idx_dq_user_date on public.daily_quests(user_id, date);

create table if not exists public.reflections (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  date        date not null default current_date,
  content     text not null,
  created_at  timestamptz default now(),
  unique (user_id, date)
);

-- =====================================================================
-- 0001_init.sql — Schema inicial de LifeOS
-- =====================================================================
-- ⚠️  EJECUTAR SOLO UNA VEZ en una BD vacía.
-- Si la BD ya tiene datos, NO ejecutes este archivo.
-- Para añadir cambios posteriores, crea nuevas migraciones 0002_, 0003_, etc.
-- =====================================================================

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  name          text,
  handle        text unique,
  avatar_url    text,
  title         text default 'Aprendiz',
  level         int  default 0,
  xp            int  default 0,
  streak        int  default 0,
  joined_at     timestamptz default now(),
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create table if not exists public.user_stats (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  stat_key text not null check (stat_key in
    ('discipline','strength','intelligence','health','finance','productivity')),
  value    int  default 0,
  xp       int  default 0,
  primary key (user_id, stat_key)
);

create table if not exists public.habits (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  icon        text default 'Sparkles',
  color       text default '#3B82F6',
  cadence     text default 'daily' check (cadence in ('daily','weekdays','weekly')),
  xp_reward   int  default 30,
  stat        text default 'discipline',
  created_at  timestamptz default now()
);

create table if not exists public.habit_logs (
  id        uuid primary key default uuid_generate_v4(),
  habit_id  uuid not null references public.habits(id) on delete cascade,
  user_id   uuid not null references public.profiles(id) on delete cascade,
  done_on   date not null default current_date,
  unique (habit_id, done_on)
);

create table if not exists public.tasks (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  category    text default 'personal' check (category in
    ('trabajo','estudio','gym','personal','casa')),
  priority    text default 'med' check (priority in ('low','med','high')),
  starts_at   timestamptz,
  ends_at     timestamptz,
  duration_min int,
  done        boolean default false,
  xp_reward   int default 20,
  created_at  timestamptz default now()
);

create table if not exists public.study_sessions (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  subject   text not null,
  minutes   int  not null check (minutes > 0),
  date      date not null default current_date,
  notes     text,
  created_at timestamptz default now()
);

create table if not exists public.workouts (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  type      text not null,
  date      date not null default current_date,
  minutes   int  not null check (minutes > 0),
  calories  int  default 0,
  prs       text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists public.body_metrics (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  date      date not null default current_date,
  weight_kg numeric(5,2) not null,
  body_fat  numeric(4,1),
  created_at timestamptz default now()
);

create table if not exists public.finance_goals (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  name      text not null,
  emoji     text default '🎯',
  target    numeric(12,2) not null,
  saved     numeric(12,2) default 0,
  monthly   numeric(12,2) default 0,
  deadline  date,
  created_at timestamptz default now()
);

create table if not exists public.transactions (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  date      date not null default current_date,
  label     text not null,
  amount    numeric(12,2) not null,
  category  text default 'Otros',
  created_at timestamptz default now()
);

create table if not exists public.achievements (
  id          uuid primary key default uuid_generate_v4(),
  code        text unique not null,
  name        text not null,
  description text,
  icon        text default 'Trophy',
  rarity      text default 'common' check (rarity in ('common','rare','epic','legendary'))
);

create table if not exists public.user_achievements (
  user_id        uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at    timestamptz default now(),
  primary key (user_id, achievement_id)
);

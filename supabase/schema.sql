-- =====================================================================
-- LifeOS · schema.sql
-- Pega este archivo en Supabase → SQL Editor → Run.
-- Crea todas las tablas, RLS, políticas, trigger de signup e índices.
-- Es idempotente: puedes ejecutarlo varias veces sin romper nada.
-- =====================================================================

-- Extensiones
create extension if not exists "uuid-ossp";

-- =====================================================================
-- 1) PROFILES (extiende auth.users)
-- =====================================================================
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

-- Stats RPG (filas: una por stat por usuario)
create table if not exists public.user_stats (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  stat_key text not null check (stat_key in
    ('discipline','strength','intelligence','health','finance','productivity')),
  value    int  default 0,
  xp       int  default 0,
  primary key (user_id, stat_key)
);

-- =====================================================================
-- 2) HÁBITOS
-- =====================================================================
create table if not exists public.habits (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  icon        text default 'Sparkles',
  color       text default '#3B82F6',
  cadence     text default 'daily' check (cadence in ('daily','weekdays','weekly')),
  xp_reward   int  default 30,
  stat        text default 'discipline',
  difficulty  text default 'medio' check (difficulty in ('facil','medio','dificil','extremo')),
  effort      text default 'sm'    check (effort in ('xs','sm','md','lg')),
  created_at  timestamptz default now()
);

-- Migración para tablas creadas antes de añadir difficulty/effort
alter table public.habits
  add column if not exists difficulty text default 'medio',
  add column if not exists effort     text default 'sm';

create table if not exists public.habit_logs (
  id        uuid primary key default uuid_generate_v4(),
  habit_id  uuid not null references public.habits(id) on delete cascade,
  user_id   uuid not null references public.profiles(id) on delete cascade,
  done_on   date not null default current_date,
  unique (habit_id, done_on)
);

-- =====================================================================
-- 3) TAREAS
-- =====================================================================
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
  difficulty  text default 'medio' check (difficulty in ('facil','medio','dificil','extremo')),
  effort      text default 'sm'    check (effort in ('xs','sm','md','lg')),
  created_at  timestamptz default now()
);

alter table public.tasks
  add column if not exists difficulty text default 'medio',
  add column if not exists effort     text default 'sm';

-- =====================================================================
-- 4) ESTUDIO
-- =====================================================================
create table if not exists public.study_sessions (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  subject   text not null,
  minutes   int  not null check (minutes > 0),
  date      date not null default current_date,
  notes     text,
  created_at timestamptz default now()
);

-- =====================================================================
-- 5) FITNESS
-- =====================================================================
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

-- =====================================================================
-- 6) FINANZAS
-- =====================================================================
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
  amount    numeric(12,2) not null,    -- negativo = gasto, positivo = ingreso
  category  text default 'Otros',
  created_at timestamptz default now()
);

-- =====================================================================
-- 7) LOGROS
-- =====================================================================
create table if not exists public.achievements (
  id          uuid primary key default uuid_generate_v4(),
  code        text unique not null,    -- ej. 'streak_7'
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

-- Logros base (idempotente)
insert into public.achievements (code, name, description, icon, rarity) values
  ('first_habit',       'Primer paso',             'Crea tu primer hábito',  'Sparkles',       'common'),
  ('first_check',       'Primer check-in',         'Marca tu primer hábito', 'Check',          'common'),
  ('level_5',           'Subiendo',                'Alcanza el nivel 5',     'Zap',            'common'),
  ('first_week',        'Primera semana',          '7 días de racha',        'Flame',          'common'),
  ('streak_21',         'Constante',               '21 días seguidos',       'Sparkles',       'rare'),
  ('level_10',          'Veterano',                'Alcanza el nivel 10',    'Trophy',         'rare'),
  ('study_100h',        'Estudiante disciplinado', '100h estudiadas',        'GraduationCap',  'rare'),
  ('gym_30',            'Monje del Gym',           '30 entrenamientos',      'Dumbbell',       'epic'),
  ('save_1000',         'Maestro del Ahorro',      '1.000€ ahorrados',       'PiggyBank',      'epic'),
  ('level_20',          'Leyenda',                 'Alcanza el nivel 20',    'Crown',          'legendary')
on conflict (code) do nothing;

-- =====================================================================
-- 7b) COACH IA (chat history + rate limiting)
-- =====================================================================
create table if not exists public.coach_messages (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  role       text not null check (role in ('user','coach')),
  content    text not null,
  mode       text default 'fallback',  -- live | fallback | error
  created_at timestamptz default now()
);

create index if not exists idx_coach_msgs_user on public.coach_messages(user_id, created_at);

create table if not exists public.coach_usage (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  hour_start timestamptz not null,
  count      int default 1,
  primary key (user_id, hour_start)
);

-- =====================================================================
-- 7c) GAMIFICACIÓN avanzada: shields, XP boost, daily quests
-- =====================================================================
alter table public.profiles
  add column if not exists streak_shields  int         default 0,
  add column if not exists xp_boost_until  timestamptz,
  add column if not exists sound_on        boolean     default true,
  add column if not exists last_login      date;

create table if not exists public.daily_quests (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  date       date not null default current_date,
  quests     jsonb not null,         -- array de {code, label, target, progress, xp, done}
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

-- =====================================================================
-- 8) ROW LEVEL SECURITY (RLS)
-- =====================================================================
-- Activar RLS en todas las tablas del usuario
alter table public.profiles          enable row level security;
alter table public.user_stats        enable row level security;
alter table public.habits            enable row level security;
alter table public.habit_logs        enable row level security;
alter table public.tasks             enable row level security;
alter table public.study_sessions    enable row level security;
alter table public.workouts          enable row level security;
alter table public.body_metrics      enable row level security;
alter table public.finance_goals     enable row level security;
alter table public.transactions      enable row level security;
alter table public.user_achievements enable row level security;
alter table public.achievements      enable row level security;
alter table public.coach_messages    enable row level security;
alter table public.coach_usage       enable row level security;
alter table public.daily_quests      enable row level security;
alter table public.reflections       enable row level security;

-- Política: el usuario solo ve / modifica lo suyo.
-- Repetimos el bloque para cada tabla.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','user_stats','habits','habit_logs','tasks','study_sessions',
    'workouts','body_metrics','finance_goals','transactions','user_achievements',
    'coach_messages','coach_usage','daily_quests','reflections'
  ]
  loop
    execute format('drop policy if exists "own_select" on public.%I', t);
    execute format('drop policy if exists "own_insert" on public.%I', t);
    execute format('drop policy if exists "own_update" on public.%I', t);
    execute format('drop policy if exists "own_delete" on public.%I', t);

    if t = 'profiles' then
      execute format($p$create policy "own_select" on public.%I for select using (auth.uid() = id)$p$, t);
      execute format($p$create policy "own_insert" on public.%I for insert with check (auth.uid() = id)$p$, t);
      execute format($p$create policy "own_update" on public.%I for update using (auth.uid() = id)$p$, t);
      execute format($p$create policy "own_delete" on public.%I for delete using (auth.uid() = id)$p$, t);
    else
      execute format($p$create policy "own_select" on public.%I for select using (auth.uid() = user_id)$p$, t);
      execute format($p$create policy "own_insert" on public.%I for insert with check (auth.uid() = user_id)$p$, t);
      execute format($p$create policy "own_update" on public.%I for update using (auth.uid() = user_id)$p$, t);
      execute format($p$create policy "own_delete" on public.%I for delete using (auth.uid() = user_id)$p$, t);
    end if;
  end loop;
end$$;

-- achievements (catálogo) es de lectura pública para usuarios autenticados
drop policy if exists "read_achievements" on public.achievements;
create policy "read_achievements" on public.achievements
  for select using (auth.role() = 'authenticated');

-- =====================================================================
-- 9) TRIGGER: crear profile + stats al registrarse
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, handle)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    '@' || substr(replace(new.id::text,'-',''), 1, 8)
  )
  on conflict (id) do nothing;

  insert into public.user_stats (user_id, stat_key) values
    (new.id,'discipline'),
    (new.id,'strength'),
    (new.id,'intelligence'),
    (new.id,'health'),
    (new.id,'finance'),
    (new.id,'productivity')
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================================================================
-- 10) ÍNDICES
-- =====================================================================
create index if not exists idx_habits_user        on public.habits(user_id);
create index if not exists idx_habit_logs_user    on public.habit_logs(user_id, done_on);
create index if not exists idx_tasks_user         on public.tasks(user_id, starts_at);
create index if not exists idx_study_user_date    on public.study_sessions(user_id, date);
create index if not exists idx_workouts_user_date on public.workouts(user_id, date);
create index if not exists idx_body_user_date     on public.body_metrics(user_id, date);
create index if not exists idx_tx_user_date       on public.transactions(user_id, date);

-- =====================================================================
-- ✓ Listo.
-- =====================================================================

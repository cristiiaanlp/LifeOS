-- =====================================================================
-- 0003_coach.sql
-- Coach IA: historial de mensajes + rate limiting por hora.
-- Seguro: solo crea tablas si no existen.
-- =====================================================================

create table if not exists public.coach_messages (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  role       text not null check (role in ('user','coach')),
  content    text not null,
  mode       text default 'fallback',
  created_at timestamptz default now()
);

create index if not exists idx_coach_msgs_user on public.coach_messages(user_id, created_at);

create table if not exists public.coach_usage (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  hour_start timestamptz not null,
  count      int default 1,
  primary key (user_id, hour_start)
);

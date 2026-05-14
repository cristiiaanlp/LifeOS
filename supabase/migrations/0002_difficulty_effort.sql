-- =====================================================================
-- 0002_difficulty_effort.sql
-- Añade los campos anti-trampa para XP: dificultad + esfuerzo.
-- Seguro: solo añade columnas si no existen. No toca datos.
-- =====================================================================

alter table public.habits
  add column if not exists difficulty text default 'medio',
  add column if not exists effort     text default 'sm';

alter table public.tasks
  add column if not exists difficulty text default 'medio',
  add column if not exists effort     text default 'sm';

-- Constraint check añadido en validación (idempotente)
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'habits_difficulty_check'
  ) then
    alter table public.habits
      add constraint habits_difficulty_check
      check (difficulty in ('facil','medio','dificil','extremo'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'habits_effort_check'
  ) then
    alter table public.habits
      add constraint habits_effort_check
      check (effort in ('xs','sm','md','lg'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'tasks_difficulty_check'
  ) then
    alter table public.tasks
      add constraint tasks_difficulty_check
      check (difficulty in ('facil','medio','dificil','extremo'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'tasks_effort_check'
  ) then
    alter table public.tasks
      add constraint tasks_effort_check
      check (effort in ('xs','sm','md','lg'));
  end if;
end$$;

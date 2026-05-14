-- =====================================================================
-- 0005_pro.sql
-- Sistema de suscripción Pro 4.99€/mes + theme preference.
-- Seguro: solo añade columnas. Sin pérdida de datos.
-- =====================================================================

alter table public.profiles
  add column if not exists is_pro            boolean     default false,
  add column if not exists pro_until         timestamptz,
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_sub_id     text,
  add column if not exists theme             text        default 'default',
  add column if not exists timezone          text        default 'Europe/Madrid';

-- Historial de pagos (audit trail)
create table if not exists public.subscription_events (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  event_type  text not null,                  -- checkout.completed | subscription.updated | subscription.deleted | invoice.paid
  amount      numeric(10,2),
  currency    text default 'EUR',
  stripe_id   text,
  raw         jsonb,
  created_at  timestamptz default now()
);

create index if not exists idx_sub_events_user on public.subscription_events(user_id, created_at);

-- RLS para las nuevas tablas
alter table public.subscription_events enable row level security;

drop policy if exists "own_select" on public.subscription_events;
create policy "own_select" on public.subscription_events
  for select using (auth.uid() = user_id);
-- Insert solo desde service role (webhook server-side) — sin policy de insert pública.

-- Logros exclusivos Pro
insert into public.achievements (code, name, description, icon, rarity) values
  ('pro_member', 'Mecenas Pro', 'Suscríbete a LifeOS Pro', 'Crown', 'epic'),
  ('habit_master', 'Maestro de hábitos', 'Mantén 10 hábitos activos', 'Flame', 'epic'),
  ('grand_legend', 'Gran leyenda', 'Alcanza el nivel 30', 'Trophy', 'legendary')
on conflict (code) do nothing;

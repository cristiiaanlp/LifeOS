# LifeOS

> Sube de nivel en la vida real. Una app gamificada que convierte tus hábitos, estudios, entrenamiento, finanzas y objetivos en un sistema RPG inteligente.

LifeOS está construido con **Next.js 14 (App Router) + React + TypeScript + Tailwind CSS + Framer Motion**, integración opcional con **Supabase** (auth) y un **Coach IA** alimentado por la API de **Anthropic** (Claude). Funciona en modo demo sin claves.

---

## ⚡ Quick start

```bash
npm install
cp .env.example .env.local        # opcional
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Sin `.env.local`:
- **Auth** acepta cualquier credencial (modo demo).
- **Coach IA** responde con sugerencias locales muy creíbles.
- Todos los trackers funcionan con datos mock realistas.

---

## 🧠 Rutas

| Ruta | Qué hay |
|---|---|
| `/` | Landing (Hero RPG, mockup, features, sección Coach, CTA) |
| `/login`, `/register` | Auth (con wiring a Supabase si lo configuras) |
| `/dashboard` | Centro de mando estilo videojuego: nivel, XP, streak, stats RPG, hábitos, tareas, logros, heatmap, coach widget |
| `/habits` | Hábitos con check-in animado, racha, consistencia 30d y heatmap general |
| `/planner` | Planificador del día con bloques por categoría + sugerencias IA |
| `/study` | Tracker de estudio (sesiones, materias, gráfica 14d, heatmap) |
| `/fitness` | Composición corporal, volumen, PRs y calorías |
| `/finance` | Objetivos visuales (PC, coche, viaje…), gastos por categoría, movimientos |
| `/coach` | Chat con el Coach IA en tiempo real (lee tus stats reales) |
| `/profile` | Personaje: stats radiales, títulos, logros desbloqueables |

---

## 🔐 Activar Supabase (opcional)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Copia anon key y URL en `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

`/login` y `/register` cambian automáticamente al modo real. Los clientes están en `src/lib/supabase/`.

---

## 🤖 Activar Coach IA con Claude (opcional)

```env
ANTHROPIC_API_KEY=sk-ant-...
```

La ruta `/api/coach` usa **Claude Sonnet 4.6** (`claude-sonnet-4-6`) si la clave existe. Si no, devuelve respuestas locales (modo `fallback`) para que la UI funcione siempre.

---

## 🎨 Sistema de diseño

Tokens en `tailwind.config.ts`:

| Token | Hex |
|---|---|
| `bg.DEFAULT` | `#0B0F17` |
| `bg.elevated` | `#111827` |
| `bg.card` | `#1F2937` |
| `brand` | `#3B82F6` |
| `success` | `#10B981` |
| `xp` | `#F59E0B` |
| `danger` | `#EF4444` |
| `violet` | `#8B5CF6` |
| `ink` | `#F9FAFB` / `#D1D5DB` / `#9CA3AF` |

Helpers en `globals.css`: `.card`, `.card-hover`, `.btn-primary`, `.btn-ghost`, `.chip`, `.glass`, `.glass-strong`, `.text-gradient-brand`, `.text-gradient-xp`.

Animaciones reutilizables: `animate-shimmer`, `animate-pulse-glow`, `animate-float`, `animate-rise`.

---

## 🗂️ Estructura

```
src/
├── app/
│   ├── (auth)/         login, register
│   ├── (app)/          dashboard, habits, planner, study, fitness, finance, coach, profile
│   ├── api/coach/      Anthropic route (Edge)
│   ├── layout.tsx      fuente, metadata, body
│   ├── globals.css     design system
│   └── page.tsx        landing
├── components/
│   ├── ui/             Button, Card, ProgressBar, XPBar, StatRing, Heatmap, Sparkline…
│   ├── dashboard/      HeroCard, StatsGrid, WeeklyChart, HabitsToday, GoalsRail, CoachWidget…
│   ├── landing/        Navbar, Hero, DashboardMockup, Features, RpgSection, CoachSection, CtaFooter
│   └── nav/            Sidebar, MobileNav, TopBar
├── lib/
│   ├── supabase/       client.ts (browser), server.ts (RSC)
│   ├── mock-data.ts    user, stats, habits, tasks, study, workouts, finance, achievements…
│   ├── xp.ts           curva de XP + títulos desbloqueables por nivel
│   ├── nav.ts          definición de navegación
│   └── utils.ts        cn, fmtNumber, fmtCurrency, pct…
└── types/index.ts      tipos compartidos
```

---

## 🧪 Scripts

```bash
npm run dev          # next dev
npm run build        # next build
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
```

---

## 🚀 Roadmap rápido para producción

- Persistencia real en Supabase (tabla `users`, `habits`, `habit_logs`, `tasks`, `sessions`, `workouts`, `transactions`, `goals`, `achievements`).
- Cron diario que reinicia `doneToday` y calcula rachas (Supabase scheduled functions o Vercel cron).
- Push notifications (web push) para hábitos pendientes.
- Animaciones de "level up" globales con `LevelUpToast` (ya está, falta conectarlo a un evento de XP).
- App móvil con Capacitor o expo-router compartiendo el design system.

---

Hecho para sentirse como subir de nivel en la vida real. ⚡

"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  CalendarDays,
  Dumbbell,
  Flame,
  PiggyBank,
  Sparkles,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Trophy,
    color: "#FBBF24",
    title: "Sistema RPG real",
    desc: "Gana XP por cada acción real. Sube de nivel, desbloquea títulos y conviértete en una versión upgradeada de ti.",
  },
  {
    icon: Flame,
    color: "#FB7185",
    title: "Hábitos con streaks",
    desc: "Check-in diario, calendarios de fuego y rachas que te enganchan a tu mejor versión.",
  },
  {
    icon: CalendarDays,
    color: "#06B6D4",
    title: "Planner IA del día",
    desc: "La IA ordena tu día por prioridades, energía y bloques de tiempo. Tú solo ejecutas.",
  },
  {
    icon: BookOpen,
    color: "#A855F7",
    title: "Tracker de estudio",
    desc: "Sesiones, materias, gráficas tipo Steam. Ve cuánto te has acercado a dominar lo que estudias.",
  },
  {
    icon: Dumbbell,
    color: "#22F1B5",
    title: "Tracker fitness",
    desc: "Entrenamientos, PRs, peso corporal y calorías. Todo conectado a tu stat de Fuerza.",
  },
  {
    icon: PiggyBank,
    color: "#10B981",
    title: "Finanzas joven-proof",
    desc: "Objetivos visuales: PC, coche, mudanza, viaje. Barras de progreso que motivan a ahorrar.",
  },
  {
    icon: Brain,
    color: "#22D3EE",
    title: "Coach IA personal",
    desc: "Detecta malos hábitos, te motiva, te reorganiza el día. No es un chatbot, es tu mentor.",
  },
  {
    icon: Sparkles,
    color: "#06B6D4",
    title: "Diseño adictivo",
    desc: "Dark mode futurista, animaciones suaves, dopamina visual cada vez que cierras un hábito.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-6xl px-4 py-28">
      <div className="mx-auto max-w-2xl text-center">
        <div className="chip mx-auto mb-4 text-ink-muted">
          <Sparkles className="h-3.5 w-3.5 text-brand" /> Todo en una sola app
        </div>
        <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Tu vida, <span className="text-gradient-brand">organizada como un juego</span>
        </h2>
        <p className="mt-4 text-ink-muted">
          Cada módulo está conectado al sistema RPG. Ahorrar, entrenar o estudiar suma XP a la stat correspondiente.
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: i * 0.04, duration: 0.5 }}
            className="card card-hover p-5"
          >
            <div
              className="mb-4 grid h-11 w-11 place-items-center rounded-xl ring-1 ring-white/5"
              style={{ background: `${f.color}1f` }}
            >
              <f.icon className="h-5 w-5" style={{ color: f.color }} />
            </div>
            <h3 className="text-base font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-ink-muted">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

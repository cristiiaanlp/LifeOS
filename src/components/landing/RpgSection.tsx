"use client";

import { motion } from "framer-motion";
import { Crown, Sparkles, Trophy } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";

const stats = [
  { label: "Disciplina",   v: 78, color: "#06B6D4" },
  { label: "Inteligencia", v: 81, color: "#A855F7" },
  { label: "Fuerza",       v: 64, color: "#FB7185" },
  { label: "Salud",        v: 70, color: "#22F1B5" },
  { label: "Finanzas",     v: 55, color: "#FBBF24" },
  { label: "Productividad",v: 73, color: "#10B981" },
];

const titles = [
  { name: "Estudiante disciplinado", unlocked: true },
  { name: "Monje del Gym", unlocked: false },
  { name: "Maestro del Ahorro", unlocked: true },
  { name: "Operador de Élite", unlocked: false },
  { name: "Leyenda", unlocked: false },
];

export function RpgSection() {
  return (
    <section id="rpg" className="relative mx-auto max-w-6xl px-4 py-28">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div className="chip mb-4"><Sparkles className="h-3.5 w-3.5 text-magenta" /> Sistema RPG</div>
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Cada acción te <span className="text-gradient-brand">construye</span>
          </h2>
          <p className="mt-4 max-w-md text-ink-muted">
            Subes 6 estadísticas reales. Entrenar sube Fuerza. Estudiar sube Inteligencia. Ahorrar sube Finanzas. Tu carácter no es ficticio: eres tú.
          </p>

          <div className="mt-6 space-y-3">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3"
              >
                <span className="w-32 text-sm text-ink-muted">{s.label}</span>
                <div className="flex-1">
                  <ProgressBar value={s.v} color={s.color} height={8} />
                </div>
                <span className="w-10 text-right text-xs tabular-nums">{s.v}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* titles card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="card relative overflow-hidden p-6"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-xp/20 blur-3xl" />
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-xp" />
              <h3 className="font-semibold">Títulos desbloqueables</h3>
            </div>
            <span className="text-xs text-ink-dim">2 / 5</span>
          </div>
          <ul className="space-y-2">
            {titles.map((t) => (
              <li
                key={t.name}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm ${
                  t.unlocked
                    ? "border-xp/30 bg-xp/10 text-amber-200"
                    : "border-white/5 bg-white/[0.02] text-ink-dim"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Trophy className={`h-4 w-4 ${t.unlocked ? "text-xp" : "text-white/20"}`} />
                  {t.name}
                </span>
                {t.unlocked ? (
                  <span className="text-[11px] uppercase tracking-wider">Desbloqueado</span>
                ) : (
                  <span className="text-[11px] uppercase tracking-wider">Bloqueado</span>
                )}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

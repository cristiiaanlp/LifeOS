"use client";

import { motion } from "framer-motion";
import { Brain, Sparkles } from "lucide-react";

const tips = [
  "Llevas 3 días sin meditar. ¿Bloqueo 10 min antes del gym?",
  "Tu mejor ventana de estudio es 10–12h. Movido a esa franja.",
  "Has gastado +28% en ocio esta semana. Aviso amistoso: tu ahorro está flojo.",
  "Solo te falta 1 hábito para tu mejor racha. Hoy es el día.",
];

export function CoachSection() {
  return (
    <section id="coach" className="relative mx-auto max-w-6xl px-4 py-28">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="card relative overflow-hidden p-6"
        >
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-magenta/30 blur-3xl" />
          <div className="mb-4 flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-magenta/15 ring-1 ring-magenta/30">
              <Brain className="h-5 w-5 text-magenta" />
            </div>
            <div>
              <div className="text-sm font-semibold">Coach IA</div>
              <div className="text-xs text-ink-dim">Lectura del día · ahora mismo</div>
            </div>
          </div>
          <ul className="space-y-2">
            {tips.map((t, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-sm text-ink-muted"
              >
                <span className="mr-2 text-magenta">›</span>
                {t}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <div>
          <div className="chip mb-4"><Sparkles className="h-3.5 w-3.5 text-magenta" /> Coach IA</div>
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Un mentor que <span className="text-gradient-brand">entiende tu vida</span>
          </h2>
          <p className="mt-4 max-w-md text-ink-muted">
            No es un chatbot. Mira tus datos reales — hábitos, energía, finanzas — y te sugiere ajustes concretos para acelerar tu progreso.
          </p>
          <ul className="mt-6 space-y-2 text-sm">
            <li className="flex items-center gap-2 text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-violet" /> Detecta patrones que se te escapan
            </li>
            <li className="flex items-center gap-2 text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Reorganiza tu día según prioridades
            </li>
            <li className="flex items-center gap-2 text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> Te motiva cuando bajas la guardia
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

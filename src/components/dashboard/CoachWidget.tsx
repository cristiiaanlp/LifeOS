"use client";

import Link from "next/link";
import { Brain, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useUser } from "@/contexts/UserProvider";

const demoTips = [
  { tone: "magenta" as const, text: "Tu mejor ventana de estudio es 10–12h. He movido «Cálculo II» a esa franja." },
  { tone: "amber"   as const, text: "Llevas 3 días sin meditar. ¿Bloqueo 10 min antes del gym?" },
  { tone: "aurora"  as const, text: "Vas +18% en XP vs. la semana pasada. Mantén el ritmo." },
];

const welcomeTips = [
  { tone: "magenta" as const, text: "Empieza creando 2 o 3 hábitos clave. Pocos pero diarios." },
  { tone: "amber"   as const, text: "Pon un objetivo financiero visible — el cerebro engancha mejor con metas concretas." },
  { tone: "aurora"  as const, text: "Tu primer nivel se desbloquea con 100 XP. Un hábito = +30 XP." },
];

const toneStyle = {
  magenta: "border-magenta/30 bg-magenta/10 text-rose-200",
  amber:   "border-xp/30 bg-xp/10 text-amber-200",
  aurora:  "border-aurora/30 bg-aurora/10 text-emerald-200",
};

export function CoachWidget() {
  const { isDemo } = useUser();
  const tips = isDemo ? demoTips : welcomeTips;
  return (
    <div className="card relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-magenta/30 blur-3xl" />
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-magenta/15 ring-1 ring-magenta/30">
            <Brain className="h-4 w-4 text-magenta" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Coach IA</h3>
            <p className="text-[11px] text-ink-dim">Lectura del día</p>
          </div>
        </div>
        <Link href="/coach" className="flex items-center gap-1 text-xs text-brand hover:underline">
          Abrir <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <ul className="space-y-2">
        {tips.map((t, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`rounded-xl border px-3 py-2 text-xs ${toneStyle[t.tone]}`}
          >
            {t.text}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

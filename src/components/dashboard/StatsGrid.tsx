"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Stat } from "@/types";

const ICONS: Record<Stat["key"], keyof typeof Icons> = {
  discipline: "Sparkles",
  strength: "Dumbbell",
  intelligence: "GraduationCap",
  health: "Heart",
  finance: "PiggyBank",
  productivity: "Zap",
};

// Cada stat lleva al módulo más relevante para subirla
const HREFS: Record<Stat["key"], string> = {
  discipline: "/habits",
  strength: "/fitness",
  intelligence: "/study",
  health: "/fitness",
  finance: "/finance",
  productivity: "/planner",
};

export function StatsGrid() {
  const { stats } = useUser();
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Estadísticas RPG</h3>
        <span className="text-[11px] text-ink-dim">Click para mejorar cada atributo</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s, i) => {
          const I = Icons[ICONS[s.key]] as any;
          return (
            <Link href={HREFS[s.key]} key={s.key} className="block">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -2 }}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-3 transition hover:border-white/15"
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <div
                      className="grid h-7 w-7 place-items-center rounded-lg ring-1 ring-white/5"
                      style={{ background: `${s.color}1f` }}
                    >
                      <I className="h-3.5 w-3.5" style={{ color: s.color }} />
                    </div>
                    <span className="text-ink-muted">{s.label}</span>
                  </div>
                  <span className="text-xs tabular-nums">{s.value}</span>
                </div>
                <ProgressBar value={s.value} color={s.color} height={6} />
                <div className="mt-2 flex items-center justify-between text-[10px] text-ink-dim">
                  <span>XP: {s.xp.toLocaleString("es-ES")}</span>
                  <span className="opacity-0 transition group-hover:opacity-100">→</span>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

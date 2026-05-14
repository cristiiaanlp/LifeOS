"use client";

import { motion } from "framer-motion";
import { Brain, Dumbbell, Flame, GraduationCap, PiggyBank, Sparkles, Trophy, Zap } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Sparkline } from "@/components/ui/Sparkline";

const stats = [
  { label: "Disciplina",   v: 78, color: "#06B6D4", icon: Sparkles },
  { label: "Fuerza",       v: 64, color: "#FB7185", icon: Dumbbell },
  { label: "Inteligencia", v: 81, color: "#A855F7", icon: GraduationCap },
  { label: "Salud",        v: 70, color: "#22F1B5", icon: Brain },
  { label: "Finanzas",     v: 55, color: "#FBBF24", icon: PiggyBank },
];

export function DashboardMockup() {
  return (
    <div className="relative rounded-3xl border border-white/10 bg-bg-elevated/80 p-3 shadow-[0_30px_120px_-20px_rgba(34,241,181,0.30),0_30px_120px_-20px_rgba(6,182,212,0.45)] backdrop-blur">
      {/* top bar */}
      <div className="flex items-center justify-between px-2 pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>
        <div className="text-[10px] text-ink-dim">lifeos.app/dashboard</div>
        <div className="w-12" />
      </div>

      <div className="grid grid-cols-12 gap-3 rounded-2xl border border-white/5 bg-bg p-4">
        {/* hero card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="col-span-12 lg:col-span-7 rounded-2xl border border-white/10 bg-gradient-to-br from-brand/20 via-aurora/15 to-magenta/8 p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-ink-dim">Buenas tardes, Álex</div>
              <div className="mt-1 text-2xl font-bold sm:text-3xl">Nivel 12 · <span className="text-gradient-xp">Estudiante disciplinado</span></div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-xp/30 bg-xp/10 px-2.5 py-1.5 text-xs">
              <Flame className="h-4 w-4 text-xp" />
              <span className="font-semibold">23 días</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-dim">
              <span>XP del nivel</span>
              <span>2420 / 4900</span>
            </div>
            <ProgressBar value={2420} max={4900} color="#F59E0B" glow shimmer height={10} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-ink-dim">Hábitos</div>
              <div className="text-lg font-bold">4/6</div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-ink-dim">Tareas hoy</div>
              <div className="text-lg font-bold">2/5</div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-ink-dim">XP hoy</div>
              <div className="text-lg font-bold text-gradient-xp">+340</div>
            </div>
          </div>
        </motion.div>

        {/* weekly chart card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.05 }}
          className="col-span-12 lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.02] p-5"
        >
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="text-xs text-ink-dim">XP esta semana</div>
              <div className="text-2xl font-bold tabular-nums">2.370</div>
            </div>
            <div className="rounded-md bg-success/15 px-2 py-0.5 text-[11px] text-emerald-300">+18%</div>
          </div>
          <Sparkline data={[220, 310, 180, 390, 420, 510, 340]} color="#F59E0B" height={70} width={300} />
          <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[9px] text-ink-dim">
            {["L","M","X","J","V","S","D"].map((d) => <span key={d}>{d}</span>)}
          </div>
        </motion.div>

        {/* stats */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="col-span-12 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:col-span-12 lg:col-span-12"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-ink-dim">
              <Trophy className="h-4 w-4 text-xp" /> Estadísticas RPG
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-ink-dim">
              <Zap className="h-3 w-3 text-xp" /> Subes 1 nivel cada ~3 días
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <s.icon className="h-3.5 w-3.5" style={{ color: s.color }} /> {s.label}
                  </div>
                  <div className="text-xs tabular-nums">{s.v}</div>
                </div>
                <ProgressBar value={s.v} color={s.color} height={6} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

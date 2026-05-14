"use client";

import { motion } from "framer-motion";
import { Crown, Flame, Sparkles } from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { fmtNumber } from "@/lib/utils";

export function HeroCard() {
  const { profile: user } = useUser();
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 6) return "Trasnochando, " + user.name;
    if (h < 12) return "Buenos días, " + user.name;
    if (h < 19) return "Buenas tardes, " + user.name;
    return "Buenas noches, " + user.name;
  })();

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card relative overflow-hidden p-6 sm:p-7"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-10 -bottom-20 h-56 w-56 rounded-full bg-magenta/25 blur-3xl" />
      <div className="pointer-events-none absolute right-1/3 bottom-1/3 h-32 w-32 rounded-full bg-aurora/20 blur-3xl" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-ink-dim">{greeting}</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
            Nivel {user.level} ·{" "}
            <span className="text-gradient-xp">{user.title}</span>
          </h2>
          <div className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-brand" /> {fmtNumber(user.xp)} XP total
            <span className="h-1 w-1 rounded-full bg-white/15" />
            <Crown className="h-3.5 w-3.5 text-xp" /> {user.handle}
          </div>
        </div>

        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-xp/30 bg-xp/10 px-3 py-2"
        >
          <Flame className="h-5 w-5 text-xp" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-amber-200/80">Racha</div>
            <div className="text-base font-bold tabular-nums">{user.streak} días</div>
          </div>
        </motion.div>
      </div>

      <div className="relative mt-6">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-ink-muted">Progreso al nivel {user.level + 1}</span>
          <span className="tabular-nums text-ink-dim">
            {fmtNumber(user.xpIntoLevel)} / {fmtNumber(user.xpForNextLevel)} XP
          </span>
        </div>
        <ProgressBar
          value={user.xpIntoLevel}
          max={user.xpForNextLevel}
          color="#F59E0B"
          glow
          shimmer
          height={12}
        />
      </div>
    </motion.section>
  );
}

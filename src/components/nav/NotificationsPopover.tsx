"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Sparkles, Trophy, Zap } from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { fmtNumber } from "@/lib/utils";

type Item = { id: string; icon: any; tone: string; title: string; sub: string };

export function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { profile, stats } = useUser();

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Construimos un feed simple basado en stats reales del usuario
  const topStat = [...stats].sort((a, b) => b.xp - a.xp)[0];
  const items: Item[] = [
    {
      id: "level",
      icon: Trophy,
      tone: "xp",
      title: `Estás en nivel ${profile.level}`,
      sub: `Te faltan ${fmtNumber(profile.xpForNextLevel - profile.xpIntoLevel)} XP para subir`,
    },
    {
      id: "streak",
      icon: Sparkles,
      tone: "magenta",
      title: profile.streak > 0 ? `Racha de ${profile.streak} días` : "Aún no tienes racha",
      sub: profile.streak > 0 ? "Mantén el ritmo hoy" : "Marca un hábito hoy para empezar",
    },
  ];
  if (topStat && topStat.xp > 0) {
    items.push({
      id: "topstat",
      icon: Zap,
      tone: "brand",
      title: `Tu mejor atributo: ${topStat.label}`,
      sub: `${fmtNumber(topStat.xp)} XP acumulados`,
    });
  }

  const toneClass: Record<string, string> = {
    xp: "bg-xp/15 text-xp ring-xp/30",
    magenta: "bg-magenta/15 text-magenta ring-magenta/30",
    brand: "bg-brand/15 text-brand ring-brand/30",
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-ink-muted transition hover:text-ink"
        title="Notificaciones"
      >
        <Bell className="h-4 w-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-11 z-40 w-72 overflow-hidden rounded-2xl border border-white/10 bg-bg-elevated shadow-card"
          >
            <div className="border-b border-white/5 px-4 py-2.5">
              <div className="text-sm font-semibold">Estado actual</div>
              <div className="text-[11px] text-ink-dim">Resumen de tu personaje</div>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {items.map((it) => (
                <div key={it.id} className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.03]">
                  <div className={"grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 " + toneClass[it.tone]}>
                    <it.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{it.title}</div>
                    <div className="text-[11px] text-ink-dim">{it.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

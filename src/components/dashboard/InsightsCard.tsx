"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { getInsights, type Insight } from "@/services/insights";

const toneClass: Record<Insight["tone"], string> = {
  brand:   "border-brand/30 bg-brand/10 text-blue-200",
  magenta: "border-magenta/30 bg-magenta/10 text-pink-200",
  aurora:  "border-aurora/30 bg-aurora/10 text-emerald-200",
  xp:      "border-xp/30 bg-xp/10 text-amber-200",
};

export function InsightsCard() {
  const { profile, isDemo, dataVersion } = useUser();
  const [items, setItems] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) {
      setItems([
        { id: "1", tone: "brand", title: "Tu mejor día es Martes", detail: "Has marcado check-ins 9 veces." },
        { id: "2", tone: "magenta", title: "12.4 h estudiadas en 60 días", detail: "Promedio de 47 min por sesión." },
        { id: "3", tone: "xp", title: "A 80 XP de nivel 13", detail: "Una sesión de estudio te sube hoy mismo." },
      ]);
      return;
    }
    const data = await getInsights(profile.id);
    setItems(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  if (loading || items.length === 0) {
    return null;
  }

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-cyan/15 ring-1 ring-cyan/30">
          <Lightbulb className="h-4 w-4 text-cyan" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">Insights</h3>
          <p className="text-[11px] text-ink-dim">Patrones detectados en tu actividad</p>
        </div>
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <motion.div
            key={it.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={"rounded-xl border p-3 " + toneClass[it.tone]}
          >
            <div className="text-sm font-semibold">{it.title}</div>
            <div className="mt-0.5 text-[11px] opacity-80">{it.detail}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

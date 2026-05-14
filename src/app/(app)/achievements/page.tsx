"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { useUser } from "@/contexts/UserProvider";
import { achievements as demoCatalog } from "@/lib/mock-data";
import { listAchievementsForUser } from "@/services/achievements";
import { cn } from "@/lib/utils";
import { Filter, Trophy } from "lucide-react";

const RARITY_ORDER = ["legendary", "epic", "rare", "common"] as const;

const RARITY: Record<string, { label: string; ring: string; glow: string; chip: string }> = {
  common:    { label: "Común",     ring: "ring-white/10",     glow: "shadow-none",                                          chip: "text-ink-dim" },
  rare:      { label: "Raro",      ring: "ring-brand/30",     glow: "shadow-glow",                                          chip: "text-blue-300" },
  epic:      { label: "Épico",     ring: "ring-magenta/40",   glow: "shadow-[0_0_36px_rgba(255,46,159,0.45)]",              chip: "text-pink-300" },
  legendary: { label: "Legendario",ring: "ring-xp/40",        glow: "shadow-glow-xp",                                        chip: "text-amber-300" },
};

type Filter = "all" | "unlocked" | "locked";

export default function AchievementsPage() {
  const { profile, isDemo, dataVersion } = useUser();
  const [items, setItems] = useState<any[]>(
    isDemo ? demoCatalog : []
  );
  const [loading, setLoading] = useState(!isDemo);
  const [filter, setFilter] = useState<Filter>("all");

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listAchievementsForUser(profile.id);
    setItems(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  const filtered = items.filter((a) => {
    if (filter === "unlocked") return a.unlocked;
    if (filter === "locked") return !a.unlocked;
    return true;
  });

  // Agrupar por rareza
  const grouped = RARITY_ORDER.map((r) => ({
    rarity: r,
    items: filtered.filter((a) => a.rarity === r),
  })).filter((g) => g.items.length > 0);

  const total = items.length;
  const unlocked = items.filter((a) => a.unlocked).length;

  if (loading) {
    return (
      <>
        <TopBar title="Logros" subtitle="Cargando..." />
        <div className="card animate-pulse p-10" />
      </>
    );
  }

  return (
    <>
      <TopBar title="Logros" subtitle={`${unlocked}/${total} desbloqueados`} />

      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-xp/15 text-xp ring-1 ring-xp/30">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">{unlocked} / {total}</div>
            <div className="text-[11px] text-ink-dim">{((unlocked / Math.max(1, total)) * 100).toFixed(0)}% del catálogo</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-1">
          {(["all", "unlocked", "locked"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-lg px-3 py-1 text-[11px] transition",
                filter === f ? "bg-white/[0.08] text-ink" : "text-ink-dim hover:text-ink"
              )}
            >
              {f === "all" ? "Todos" : f === "unlocked" ? "Desbloqueados" : "Bloqueados"}
            </button>
          ))}
        </div>
      </Card>

      <div className="space-y-5">
        {grouped.map((g, gi) => (
          <div key={g.rarity}>
            <div className="mb-3 flex items-center gap-2">
              <div className={cn("h-2 w-2 rounded-full", RARITY[g.rarity].chip)} style={{ background: "currentColor" }} />
              <h2 className={cn("text-sm font-semibold", RARITY[g.rarity].chip)}>
                {RARITY[g.rarity].label}
              </h2>
              <span className="text-[11px] text-ink-dim">{g.items.length}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.items.map((a, i) => {
                const I = (Icons as any)[a.icon] ?? Icons.Trophy;
                const r = RARITY[a.rarity];
                return (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (gi * 0.05) + (i * 0.03) }}
                    className={cn(
                      "card relative overflow-hidden p-5 text-center",
                      !a.unlocked && "grayscale opacity-50"
                    )}
                  >
                    <div
                      className={cn(
                        "mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl ring-1",
                        a.unlocked ? r.ring : "ring-white/5",
                        a.unlocked && r.glow
                      )}
                      style={{
                        background: a.unlocked
                          ? "linear-gradient(160deg, rgba(245,158,11,0.18), rgba(0,0,0,0))"
                          : "rgba(255,255,255,0.02)",
                      }}
                    >
                      <I className={cn("h-7 w-7", a.unlocked ? r.chip : "text-ink-dim")} />
                    </div>
                    <div className="text-sm font-semibold">{a.name}</div>
                    <p className="mt-1 text-[11px] text-ink-dim">{a.description}</p>
                    {a.unlocked && a.unlockedAt && (
                      <p className="mt-2 text-[10px] text-ink-dim">
                        Desbloqueado el {new Date(a.unlockedAt).toLocaleDateString("es-ES")}
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

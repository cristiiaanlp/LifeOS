"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";
import { achievements as catalogDemo } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { listAchievementsForUser } from "@/services/achievements";
import { cn } from "@/lib/utils";

const RARITY: Record<string, { ring: string; glow: string; chip: string }> = {
  common:    { ring: "ring-white/10", glow: "shadow-none", chip: "text-ink-dim" },
  rare:      { ring: "ring-brand/30", glow: "shadow-glow", chip: "text-blue-300" },
  epic:      { ring: "ring-magenta/40", glow: "shadow-[0_0_36px_rgba(255,46,159,0.45)]", chip: "text-pink-300" },
  legendary: { ring: "ring-xp/40", glow: "shadow-glow-xp", chip: "text-amber-300" },
};

type Item = {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: keyof typeof RARITY;
  unlocked: boolean;
};

export function AchievementsRow() {
  const { profile, isDemo, dataVersion } = useUser();
  const [items, setItems] = useState<Item[]>(() =>
    isDemo
      ? catalogDemo.map((a) => ({
          id: a.id,
          name: a.name,
          description: a.description,
          icon: a.icon,
          rarity: a.rarity,
          unlocked: a.unlocked,
        }))
      : []
  );
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listAchievementsForUser(profile.id);
    setItems(
      data.map((a) => ({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
        rarity: a.rarity,
        unlocked: a.unlocked,
      }))
    );
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  if (loading) {
    return (
      <div className="card animate-pulse p-5">
        <div className="mb-4 h-4 w-24 rounded bg-white/5" />
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white/[0.02]" />
          ))}
        </div>
      </div>
    );
  }

  const unlockedCount = items.filter((a) => a.unlocked).length;

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Logros</h3>
        <Link href="/achievements" className="text-xs text-brand hover:underline">
          Ver todos · {unlockedCount}/{items.length}
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {items.map((a, i) => {
          const I = (Icons as any)[a.icon] ?? Icons.Trophy;
          const r = RARITY[a.rarity];
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              title={a.description}
              className={cn(
                "group relative grid place-items-center gap-1 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-center transition",
                !a.unlocked && "grayscale opacity-50"
              )}
            >
              <div
                className={cn(
                  "grid h-12 w-12 place-items-center rounded-xl ring-1",
                  a.unlocked ? r.ring : "ring-white/5",
                  a.unlocked && r.glow
                )}
                style={{
                  background: a.unlocked
                    ? "linear-gradient(160deg, rgba(245,158,11,0.18), rgba(0,0,0,0))"
                    : "rgba(255,255,255,0.02)",
                }}
              >
                <I className={cn("h-6 w-6", a.unlocked ? r.chip : "text-ink-dim")} />
              </div>
              <div className="line-clamp-2 text-[11px] font-medium">{a.name}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { habits as seed } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { listHabits, toggleHabitToday } from "@/services/habits";
import { awardXp } from "@/services/xp";
import type { Habit } from "@/types";
import { Flame } from "lucide-react";

export function HabitsToday() {
  const { profile, isDemo, refresh, bumpData, dataVersion } = useUser();
  const [list, setList] = useState<Habit[]>(isDemo ? seed : []);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listHabits(profile.id);
    setList(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  async function onToggle(h: Habit) {
    if (isDemo) {
      setList((cur) =>
        cur.map((x) =>
          x.id === h.id
            ? { ...x, doneToday: !x.doneToday, streak: x.doneToday ? Math.max(0, x.streak - 1) : x.streak + 1 }
            : x
        )
      );
      return;
    }
    const willBeDone = !h.doneToday;
    setList((cur) => cur.map((x) => (x.id === h.id ? { ...x, doneToday: willBeDone } : x)));
    try {
      const isDone = await toggleHabitToday(profile.id, h.id);
      await awardXp(profile.id, h.stat, isDone ? h.xpReward : -h.xpReward);
      await Promise.all([reload(), refresh()]);
      bumpData();
    } catch {
      setList((cur) => cur.map((x) => (x.id === h.id ? { ...x, doneToday: h.doneToday } : x)));
    }
  }

  if (loading) {
    return (
      <div className="card animate-pulse p-5">
        <div className="mb-4 h-4 w-24 rounded bg-white/5" />
        <div className="grid grid-cols-3 gap-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-white/[0.03]" />
          ))}
        </div>
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Hábitos · hoy</h3>
        </div>
        <EmptyState
          icon={Icons.Flame}
          title="Aún no tienes hábitos"
          description="Crea el primero y empieza tu racha."
          color="#FF2E9F"
          compact
        />
        <Link href="/habits" className="mt-2 block text-center text-[11px] text-ink-dim hover:text-ink">
          Ir a Hábitos →
        </Link>
      </div>
    );
  }

  const done = list.filter((h) => h.doneToday).length;

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Hábitos · hoy</h3>
          <p className="text-[11px] text-ink-dim">{done}/{list.length} completados</p>
        </div>
        <Link href="/habits" className="text-[11px] text-brand hover:underline">Ver todos →</Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.slice(0, 6).map((h, i) => {
          const I = (Icons as any)[h.icon] ?? Icons.Sparkles;
          return (
            <motion.button
              key={h.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => onToggle(h)}
              className={cn(
                "group relative overflow-hidden rounded-xl border p-3 text-left transition",
                h.doneToday
                  ? "border-success/40 bg-success/10"
                  : "border-white/5 bg-white/[0.02] hover:border-white/15"
              )}
            >
              {h.doneToday && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-success/30 text-emerald-300"
                >
                  <Icons.Check className="h-3 w-3" />
                </motion.span>
              )}
              <div
                className="mb-2 grid h-9 w-9 place-items-center rounded-lg ring-1 ring-white/5"
                style={{ background: `${h.color}1f` }}
              >
                <I className="h-4 w-4" style={{ color: h.color }} />
              </div>
              <div className="truncate text-xs font-medium">{h.name}</div>
              <div className="mt-1 flex items-center gap-1 text-[10px] text-ink-dim">
                <Flame className="h-2.5 w-2.5 text-xp" />
                <span>{h.streak} días</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

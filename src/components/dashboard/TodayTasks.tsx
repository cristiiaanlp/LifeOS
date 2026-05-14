"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, CalendarClock, ListTodo, Sparkles } from "lucide-react";
import { tasks as initial } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { listTasksToday, statForCategory, toggleTaskDone } from "@/services/tasks";
import { awardXp } from "@/services/xp";
import type { Task } from "@/types";

const PRIORITY: Record<string, string> = {
  high: "border-danger/40 text-red-300",
  med: "border-amber-400/30 text-amber-300",
  low: "border-white/10 text-ink-dim",
};

const CAT_COLOR: Record<string, string> = {
  trabajo: "#06B6D4",
  estudio: "#A855F7",
  gym: "#FB7185",
  personal: "#22F1B5",
  casa: "#FBBF24",
};

function timeOf(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}

export function TodayTasks() {
  const { profile, isDemo, refresh, bumpData, dataVersion } = useUser();
  const [list, setList] = useState<Task[]>(isDemo ? initial : []);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listTasksToday(profile.id);
    setList(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  async function onToggle(t: Task) {
    if (isDemo) {
      setList((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
      return;
    }
    const willBeDone = !t.done;
    setList((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: willBeDone } : x)));
    try {
      await toggleTaskDone(t.id, willBeDone);
      await awardXp(profile.id, statForCategory(t.category), willBeDone ? t.xpReward : -t.xpReward);
      await refresh();
      bumpData();
    } catch {
      setList((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: t.done } : x)));
    }
  }

  if (loading) {
    return (
      <div className="card animate-pulse p-5">
        <div className="mb-4 h-4 w-24 rounded bg-white/5" />
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-white/[0.03]" />
          ))}
        </div>
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Hoy</h3>
          <Link href="/planner" className="text-xs text-brand hover:underline">+ Nueva tarea</Link>
        </div>
        <EmptyState
          icon={ListTodo}
          title="Sin tareas para hoy"
          description="Planifica tu día y gana XP por cada bloque completado."
          color="#3B82F6"
          compact
        />
      </div>
    );
  }

  const done = list.filter((t) => t.done).length;
  const xpGained = list.filter((t) => t.done).reduce((a, b) => a + b.xpReward, 0);

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Hoy</h3>
          <p className="text-[11px] text-ink-dim">{done}/{list.length} tareas · +{xpGained} XP ganados</p>
        </div>
        <Link href="/planner" className="text-xs text-brand hover:underline">+ Nueva tarea</Link>
      </div>
      <div className="space-y-2">
        {list.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className={cn(
              "group flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition",
              t.done && "opacity-60"
            )}
          >
            <button
              onClick={() => onToggle(t)}
              className={cn(
                "grid h-7 w-7 shrink-0 place-items-center rounded-lg border transition",
                t.done
                  ? "border-success/40 bg-success/20 text-emerald-300"
                  : "border-white/15 bg-white/[0.03] text-ink-dim hover:border-brand/40 hover:text-brand"
              )}
            >
              {t.done && <Check className="h-3.5 w-3.5" />}
            </button>

            <div className="min-w-0 flex-1">
              <div className={cn("text-sm font-medium", t.done && "line-through")}>{t.title}</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-dim">
                {t.startsAt && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3 w-3" /> {timeOf(t.startsAt)}{t.endsAt && `–${timeOf(t.endsAt)}`}
                  </span>
                )}
                <span
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] capitalize"
                  style={{ background: `${CAT_COLOR[t.category]}1a`, color: CAT_COLOR[t.category] }}
                >
                  {t.category}
                </span>
                <span className={cn("inline-flex items-center rounded border px-1.5 py-0.5 text-[10px]", PRIORITY[t.priority])}>
                  {t.priority}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 rounded-md bg-xp/10 px-2 py-1 text-[11px] text-amber-300">
              <Sparkles className="h-3 w-3" /> +{t.xpReward}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

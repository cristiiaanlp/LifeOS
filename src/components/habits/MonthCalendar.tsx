"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Habit } from "@/types";

const WEEK = ["L", "M", "X", "J", "V", "S", "D"];

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

function daysAgoOf(date: Date, n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return ymd(d) === ymd(date);
}

/**
 * Recibe los hábitos (con su `history` de 35 días recientes) y renderiza un
 * grid mensual donde cada día se colorea según cuántos hábitos se cerraron.
 */
export function MonthCalendar({ habits }: { habits: Habit[] }) {
  const [offset, setOffset] = useState(0); // 0 = este mes, -1 = anterior

  const view = useMemo(() => {
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + offset);
    return base;
  }, [offset]);

  const first = startOfMonth(view);
  const last = endOfMonth(view);
  const firstDow = (first.getDay() + 6) % 7; // lunes = 0

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Mapa fecha → conteo de hábitos hechos
  const counts: Map<string, number> = new Map();
  for (const h of habits) {
    h.history.forEach((v, idx) => {
      if (v !== 1) return;
      const offsetDays = h.history.length - 1 - idx;
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - offsetDays);
      const key = ymd(d);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
  }

  const cells: { date: Date | null; key: string; count: number; isToday: boolean }[] = [];
  for (let i = 0; i < firstDow; i++) cells.push({ date: null, key: "pad-" + i, count: 0, isToday: false });
  for (let d = 1; d <= last.getDate(); d++) {
    const date = new Date(view.getFullYear(), view.getMonth(), d);
    const key = ymd(date);
    cells.push({
      date,
      key,
      count: counts.get(key) ?? 0,
      isToday: date.getTime() === today.getTime(),
    });
  }

  const intensity = (c: number) => {
    if (c === 0) return "rgba(255,255,255,0.04)";
    if (c === 1) return "rgba(255,46,159,0.25)";
    if (c === 2) return "rgba(255,46,159,0.45)";
    if (c === 3) return "rgba(255,46,159,0.7)";
    return "#FF2E9F";
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => setOffset((o) => o - 1)}
          className="grid h-8 w-8 place-items-center rounded-lg border border-white/5 text-ink-dim hover:bg-white/[0.05] hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-sm font-semibold capitalize">
          {view.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
        </div>
        <button
          onClick={() => setOffset((o) => (o < 0 ? o + 1 : 0))}
          disabled={offset >= 0}
          className="grid h-8 w-8 place-items-center rounded-lg border border-white/5 text-ink-dim transition hover:bg-white/[0.05] hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] text-ink-dim">
        {WEEK.map((d) => <div key={d}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((c, i) =>
          c.date ? (
            <motion.div
              key={c.key}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.005 }}
              title={`${c.date.toLocaleDateString("es-ES")} · ${c.count} hábito(s)`}
              className={
                "relative aspect-square rounded-md ring-1 " +
                (c.isToday ? "ring-brand/60" : "ring-white/5")
              }
              style={{
                background: intensity(c.count),
                boxShadow: c.count >= 4 ? "0 0 8px rgba(255,46,159,0.5)" : undefined,
              }}
            >
              <span className="absolute inset-0 grid place-items-center text-[10px] font-medium text-white/80">
                {c.date.getDate()}
              </span>
            </motion.div>
          ) : (
            <div key={c.key} />
          )
        )}
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-ink-dim">
        <span>Menos</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="h-2.5 w-2.5 rounded-sm" style={{ background: intensity(l) }} />
        ))}
        <span>Más</span>
      </div>
    </div>
  );
}

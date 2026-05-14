"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { computeXp } from "@/lib/xp-formula";
import type { Difficulty, Effort } from "@/types";

function daysAgoISO(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function ymd(date: Date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Suma de XP ganado cada día durante los últimos `days` días.
 * Fuentes:
 *  - habit_logs (XP del hábito por cada check-in)
 *  - tasks done (XP del task según done estado; aproximamos como "si está done, cuenta para hoy")
 *      → en realidad sólo podemos saber created_at; mejor descartar tareas y centrar en logs.
 *  - study_sessions (minutos = XP a Inteligencia)
 *  - workouts (minutos = XP a Fuerza)
 *  - body_metrics (10 XP Salud por entrada)
 *  - finance_goals deposit no se trackea como evento separado → omitido.
 *
 * Devuelve array ordenado de más antiguo a más reciente.
 */
export async function getDailyXp(
  userId: string,
  days = 14
): Promise<{ date: string; xp: number; day: string }[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const since = daysAgoISO(days - 1);

  const [habitLogs, habits, sessions, workouts, body] = await Promise.all([
    sb
      .from("habit_logs")
      .select("habit_id, done_on")
      .eq("user_id", userId)
      .gte("done_on", since),
    sb.from("habits").select("id, difficulty, effort, xp_reward").eq("user_id", userId),
    sb
      .from("study_sessions")
      .select("date, minutes")
      .eq("user_id", userId)
      .gte("date", since),
    sb
      .from("workouts")
      .select("date, minutes")
      .eq("user_id", userId)
      .gte("date", since),
    sb
      .from("body_metrics")
      .select("date")
      .eq("user_id", userId)
      .gte("date", since),
  ]);

  // mapa habit_id → xp por check-in (siempre recalculado vía fórmula)
  const habitXp: Map<string, number> = new Map();
  for (const h of (habits.data ?? []) as Array<{
    id: string;
    difficulty: Difficulty | null;
    effort: Effort | null;
    xp_reward: number;
  }>) {
    const d = h.difficulty ?? "medio";
    const e = h.effort ?? "sm";
    habitXp.set(h.id, computeXp(d, e));
  }

  // mapa fecha → XP acumulado
  const tally: Map<string, number> = new Map();
  function add(date: string, amount: number) {
    tally.set(date, (tally.get(date) ?? 0) + amount);
  }

  for (const l of (habitLogs.data ?? []) as Array<{ habit_id: string; done_on: string }>) {
    add(l.done_on, habitXp.get(l.habit_id) ?? 0);
  }
  for (const s of (sessions.data ?? []) as Array<{ date: string; minutes: number }>) {
    add(s.date, s.minutes);
  }
  for (const w of (workouts.data ?? []) as Array<{ date: string; minutes: number }>) {
    add(w.date, w.minutes);
  }
  for (const _ of (body.data ?? []) as Array<{ date: string }>) {
    add(_.date, 10);
  }

  // generar array contiguo
  const out: { date: string; xp: number; day: string }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const date = ymd(d);
    out.push({
      date,
      xp: tally.get(date) ?? 0,
      day: d.toLocaleDateString("es-ES", { weekday: "short" }),
    });
  }
  return out;
}

/** Agregado en 7 días con etiqueta corta (Lun..Dom). */
export async function getWeeklyXp(userId: string) {
  const data = await getDailyXp(userId, 7);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1, 3);
  return data.map((d) => ({ day: cap(d.day), xp: d.xp }));
}

/** 84 días con niveles 0-4 escalados según el máximo del periodo. */
export async function getActivityHeatmap(
  userId: string
): Promise<{ date: string; level: 0 | 1 | 2 | 3 | 4 }[]> {
  const data = await getDailyXp(userId, 84);
  const max = Math.max(1, ...data.map((d) => d.xp));
  return data.map((d) => {
    const r = d.xp / max;
    let lvl: 0 | 1 | 2 | 3 | 4 = 0;
    if (r > 0 && r <= 0.25) lvl = 1;
    else if (r <= 0.5) lvl = 2;
    else if (r <= 0.8) lvl = 3;
    else if (r > 0.8) lvl = 4;
    return { date: d.date, level: lvl };
  });
}

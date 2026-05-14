"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { computeXp } from "@/lib/xp-formula";
import { todayLocal, daysAgoLocal } from "@/lib/date";
import type { Difficulty, Effort, Habit, StatKey } from "@/types";

type Row = {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  cadence: "daily" | "weekdays" | "weekly";
  xp_reward: number;
  stat: string;
  difficulty: Difficulty | null;
  effort: Effort | null;
  created_at: string;
};

type LogRow = { habit_id: string; done_on: string };

const HIST_DAYS = 35;

const todayISO = todayLocal;
const daysAgoISO = daysAgoLocal;

function buildHistory(logs: LogRow[]): number[] {
  const set = new Set(logs.map((l) => l.done_on));
  const arr: number[] = [];
  for (let i = HIST_DAYS - 1; i >= 0; i--) {
    arr.push(set.has(daysAgoISO(i)) ? 1 : 0);
  }
  return arr;
}

function computeStreak(logs: LogRow[]): { current: number; best: number } {
  const set = new Set(logs.map((l) => l.done_on));
  // current: cuenta desde hoy o ayer hacia atrás
  let current = 0;
  let i = 0;
  // si no hizo hoy pero hizo ayer, la racha sigue viva hasta ayer
  if (!set.has(todayISO()) && set.has(daysAgoISO(1))) i = 1;
  while (set.has(daysAgoISO(i))) {
    current++;
    i++;
  }
  // best: la mejor secuencia en los últimos 365 días
  let best = 0;
  let run = 0;
  for (let d = 365; d >= 0; d--) {
    if (set.has(daysAgoISO(d))) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return { current, best };
}

export async function listHabits(userId: string): Promise<Habit[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];

  const [{ data: rows }, { data: logs }] = await Promise.all([
    sb.from("habits").select("*").eq("user_id", userId).order("created_at", { ascending: true }),
    sb
      .from("habit_logs")
      .select("habit_id, done_on")
      .eq("user_id", userId)
      .gte("done_on", daysAgoISO(365)),
  ]);

  const allLogs = (logs ?? []) as LogRow[];
  const today = todayISO();

  return ((rows ?? []) as Row[]).map((r) => {
    const habitLogs = allLogs.filter((l) => l.habit_id === r.id);
    const history = buildHistory(habitLogs);
    const { current, best } = computeStreak(habitLogs);
    const difficulty: Difficulty = r.difficulty ?? "medio";
    const effort: Effort = r.effort ?? "sm";
    // Recalculamos siempre por si el xp_reward de DB quedó desfasado.
    const xpReward = computeXp(difficulty, effort);
    return {
      id: r.id,
      name: r.name,
      icon: r.icon,
      color: r.color,
      cadence: r.cadence,
      difficulty,
      effort,
      xpReward,
      stat: r.stat as StatKey,
      streak: current,
      bestStreak: best,
      history,
      doneToday: habitLogs.some((l) => l.done_on === today),
    };
  });
}

export type CreateHabitInput = {
  name: string;
  icon: string;
  color: string;
  cadence: "daily" | "weekdays" | "weekly";
  difficulty: Difficulty;
  effort: Effort;
  stat: StatKey;
};

export type UpdateHabitInput = Partial<CreateHabitInput>;

export async function updateHabit(habitId: string, input: UpdateHabitInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name;
  if (input.icon !== undefined) payload.icon = input.icon;
  if (input.color !== undefined) payload.color = input.color;
  if (input.cadence !== undefined) payload.cadence = input.cadence;
  if (input.stat !== undefined) payload.stat = input.stat;
  if (input.difficulty !== undefined) payload.difficulty = input.difficulty;
  if (input.effort !== undefined) payload.effort = input.effort;
  // Si difficulty/effort cambian, recalculamos xp_reward
  if (input.difficulty !== undefined || input.effort !== undefined) {
    const { data: current } = await sb
      .from("habits")
      .select("difficulty, effort")
      .eq("id", habitId)
      .maybeSingle();
    const d = (input.difficulty ?? current?.difficulty ?? "medio") as Difficulty;
    const e = (input.effort ?? current?.effort ?? "sm") as Effort;
    payload.xp_reward = computeXp(d, e);
  }
  const { error } = await sb.from("habits").update(payload).eq("id", habitId);
  if (error) throw error;
}

export async function createHabit(userId: string, input: CreateHabitInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const xpReward = computeXp(input.difficulty, input.effort);
  const { data, error } = await sb
    .from("habits")
    .insert({
      user_id: userId,
      name: input.name,
      icon: input.icon,
      color: input.color,
      cadence: input.cadence,
      xp_reward: xpReward,
      stat: input.stat,
      difficulty: input.difficulty,
      effort: input.effort,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Row;
}

export async function deleteHabit(habitId: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("habits").delete().eq("id", habitId);
  if (error) throw error;
}

/** Devuelve true si el hábito quedó marcado como hecho hoy, false si se desmarcó. */
export async function toggleHabitToday(userId: string, habitId: string): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const today = todayISO();

  const { data: existing } = await sb
    .from("habit_logs")
    .select("id")
    .eq("habit_id", habitId)
    .eq("done_on", today)
    .maybeSingle();

  if (existing) {
    await sb.from("habit_logs").delete().eq("id", existing.id);
    return false;
  } else {
    await sb.from("habit_logs").insert({
      habit_id: habitId,
      user_id: userId,
      done_on: today,
    });
    return true;
  }
}

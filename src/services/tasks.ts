"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { computeXp } from "@/lib/xp-formula";
import type { Difficulty, Effort, Task } from "@/types";

type Row = {
  id: string;
  user_id: string;
  title: string;
  category: Task["category"];
  priority: Task["priority"];
  starts_at: string | null;
  ends_at: string | null;
  duration_min: number | null;
  done: boolean;
  xp_reward: number;
  difficulty: Difficulty | null;
  effort: Effort | null;
  created_at: string;
};

function rowToTask(r: Row): Task {
  const difficulty: Difficulty = r.difficulty ?? "medio";
  const effort: Effort = r.effort ?? "sm";
  return {
    id: r.id,
    title: r.title,
    category: r.category,
    priority: r.priority,
    startsAt: r.starts_at ?? undefined,
    endsAt: r.ends_at ?? undefined,
    durationMin: r.duration_min ?? undefined,
    difficulty,
    effort,
    done: r.done,
    xpReward: computeXp(difficulty, effort),
  };
}

export async function listTasksToday(userId: string): Promise<Task[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const { data, error } = await sb
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .or(`starts_at.gte.${start.toISOString()},starts_at.is.null`)
    .lte("starts_at", end.toISOString())
    .order("starts_at", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return ((data ?? []) as Row[]).map(rowToTask);
}

export async function listTasksAll(userId: string): Promise<Task[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("starts_at", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return ((data ?? []) as Row[]).map(rowToTask);
}

export type CreateTaskInput = {
  title: string;
  category: Task["category"];
  priority: Task["priority"];
  startsAt?: string;
  endsAt?: string;
  durationMin?: number;
  difficulty: Difficulty;
  effort: Effort;
};

export async function createTask(userId: string, input: CreateTaskInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const xpReward = computeXp(input.difficulty, input.effort);
  const { data, error } = await sb
    .from("tasks")
    .insert({
      user_id: userId,
      title: input.title,
      category: input.category,
      priority: input.priority,
      starts_at: input.startsAt ?? null,
      ends_at: input.endsAt ?? null,
      duration_min: input.durationMin ?? null,
      xp_reward: xpReward,
      difficulty: input.difficulty,
      effort: input.effort,
    })
    .select()
    .single();
  if (error) throw error;
  return rowToTask(data as Row);
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export async function updateTask(taskId: string, input: UpdateTaskInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title;
  if (input.category !== undefined) payload.category = input.category;
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.startsAt !== undefined) payload.starts_at = input.startsAt ?? null;
  if (input.endsAt !== undefined) payload.ends_at = input.endsAt ?? null;
  if (input.durationMin !== undefined) payload.duration_min = input.durationMin ?? null;
  if (input.difficulty !== undefined) payload.difficulty = input.difficulty;
  if (input.effort !== undefined) payload.effort = input.effort;
  if (input.difficulty !== undefined || input.effort !== undefined) {
    const { data: current } = await sb
      .from("tasks")
      .select("difficulty, effort")
      .eq("id", taskId)
      .maybeSingle();
    const d = (input.difficulty ?? current?.difficulty ?? "medio") as Difficulty;
    const e = (input.effort ?? current?.effort ?? "sm") as Effort;
    payload.xp_reward = computeXp(d, e);
  }
  const { error } = await sb.from("tasks").update(payload).eq("id", taskId);
  if (error) throw error;
}

export async function toggleTaskDone(taskId: string, done: boolean) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("tasks").update({ done }).eq("id", taskId);
  if (error) throw error;
}

export async function deleteTask(taskId: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("tasks").delete().eq("id", taskId);
  if (error) throw error;
}

// Mapeo categoría → stat para XP
export function statForCategory(c: Task["category"]) {
  switch (c) {
    case "estudio": return "intelligence" as const;
    case "gym": return "strength" as const;
    case "trabajo": return "productivity" as const;
    case "casa": return "discipline" as const;
    case "personal": return "health" as const;
  }
}

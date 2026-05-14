"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";

export type QuestCode =
  | "complete_3_habits"
  | "complete_2_tasks"
  | "study_25"
  | "workout_20"
  | "save_anything"
  | "no_skip_habit";

export interface Quest {
  code: QuestCode;
  label: string;
  description: string;
  target: number;
  progress: number;
  xp: number;
  done: boolean;
  emoji: string;
}

const POOL: Omit<Quest, "progress" | "done">[] = [
  { code: "complete_3_habits", label: "Cierra 3 hábitos hoy",    description: "Marca 3 check-ins de cualquier hábito.",   target: 3, xp: 60, emoji: "🔥" },
  { code: "complete_2_tasks",  label: "Cumple 2 tareas",          description: "Completa al menos 2 tareas del planner.",  target: 2, xp: 50, emoji: "✅" },
  { code: "study_25",          label: "Estudia 25 minutos",       description: "Registra una sesión de 25 min o más.",      target: 25, xp: 70, emoji: "📚" },
  { code: "workout_20",        label: "Entrena 20 minutos",       description: "Registra un entrenamiento de 20 min o más.", target: 20, xp: 70, emoji: "💪" },
  { code: "save_anything",     label: "Aporta a un objetivo",     description: "Suma cualquier cantidad a un objetivo.",   target: 1, xp: 40, emoji: "💰" },
  { code: "no_skip_habit",     label: "Cierra el día con racha",  description: "Marca al menos 1 hábito antes de medianoche.", target: 1, xp: 30, emoji: "🎯" },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// Pseudo-RNG determinista para que las quests sean estables durante el día.
function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Genera (si no existen) o devuelve las 3 quests del día con su progreso actual.
 */
export async function getTodayQuests(userId: string): Promise<Quest[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];

  const today = todayISO();
  const { data: existing } = await sb
    .from("daily_quests")
    .select("quests")
    .eq("user_id", userId)
    .eq("date", today)
    .maybeSingle();

  let quests: Quest[];
  if (existing?.quests) {
    quests = existing.quests as Quest[];
  } else {
    const picked = seededShuffle(POOL, userId + today).slice(0, 3);
    quests = picked.map((q) => ({ ...q, progress: 0, done: false }));
    await sb.from("daily_quests").insert({
      user_id: userId,
      date: today,
      quests,
      completed: 0,
    });
  }

  // Recalcular progreso desde datos reales
  const updated = await computeProgress(userId, today, quests);
  return updated;
}

async function computeProgress(userId: string, date: string, quests: Quest[]): Promise<Quest[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return quests;

  // Métricas del día
  const startOfDay = `${date}T00:00:00.000Z`;
  const endOfDay = `${date}T23:59:59.999Z`;

  const [logs, tasks, sessions, workouts] = await Promise.all([
    sb.from("habit_logs").select("id").eq("user_id", userId).eq("done_on", date),
    sb
      .from("tasks")
      .select("id")
      .eq("user_id", userId)
      .eq("done", true)
      .gte("starts_at", startOfDay)
      .lte("starts_at", endOfDay),
    sb.from("study_sessions").select("minutes").eq("user_id", userId).eq("date", date),
    sb.from("workouts").select("minutes").eq("user_id", userId).eq("date", date),
  ]);

  const habitsToday = logs.data?.length ?? 0;
  const tasksToday = tasks.data?.length ?? 0;
  const studyMin = (sessions.data ?? []).reduce((a: number, s: any) => a + (s.minutes ?? 0), 0);
  const workoutMin = (workouts.data ?? []).reduce((a: number, w: any) => a + (w.minutes ?? 0), 0);

  // save_anything: lo trackeamos cuando llaman markQuestProgress("save_anything", 1)
  // no_skip_habit: igual que habitsToday >= 1

  const next = quests.map((q) => {
    let progress = q.progress;
    switch (q.code) {
      case "complete_3_habits": progress = habitsToday; break;
      case "complete_2_tasks":  progress = tasksToday;  break;
      case "study_25":          progress = studyMin;    break;
      case "workout_20":        progress = workoutMin;  break;
      case "no_skip_habit":     progress = habitsToday >= 1 ? 1 : 0; break;
      // save_anything: persistimos en progress directamente cuando ocurre
    }
    const done = progress >= q.target;
    return { ...q, progress, done };
  });

  // Persistimos snapshot
  await sb
    .from("daily_quests")
    .update({
      quests: next,
      completed: next.filter((q) => q.done).length,
    })
    .eq("user_id", userId)
    .eq("date", date);

  return next;
}

/**
 * Marca progreso manual (por ahora sólo save_anything).
 * Devuelve las quests nuevas (post-update) y los códigos recién completados.
 */
export async function markQuestProgress(
  userId: string,
  code: QuestCode,
  delta: number = 1
): Promise<{ quests: Quest[]; newlyCompleted: Quest[] }> {
  const sb = getSupabaseBrowser();
  if (!sb) return { quests: [], newlyCompleted: [] };

  const today = todayISO();
  const { data: existing } = await sb
    .from("daily_quests")
    .select("quests")
    .eq("user_id", userId)
    .eq("date", today)
    .maybeSingle();

  if (!existing?.quests) return { quests: [], newlyCompleted: [] };

  const before = existing.quests as Quest[];
  const after = before.map((q) =>
    q.code === code && !q.done
      ? { ...q, progress: Math.min(q.target, q.progress + delta), done: q.progress + delta >= q.target }
      : q
  );

  await sb
    .from("daily_quests")
    .update({ quests: after, completed: after.filter((q) => q.done).length })
    .eq("user_id", userId)
    .eq("date", today);

  const newlyCompleted = after.filter((q, i) => q.done && !before[i].done);
  return { quests: after, newlyCompleted };
}

/**
 * Recalcula progreso automático (llamar tras crear log/task/session/workout).
 * Devuelve quests nuevas y las que se acaban de completar.
 */
export async function refreshQuestProgress(userId: string): Promise<{
  quests: Quest[];
  newlyCompleted: Quest[];
}> {
  const sb = getSupabaseBrowser();
  if (!sb) return { quests: [], newlyCompleted: [] };

  const today = todayISO();
  const { data: existing } = await sb
    .from("daily_quests")
    .select("quests")
    .eq("user_id", userId)
    .eq("date", today)
    .maybeSingle();

  if (!existing?.quests) return { quests: [], newlyCompleted: [] };

  const before = existing.quests as Quest[];
  const after = await computeProgress(userId, today, before);
  const newlyCompleted = after.filter((q, i) => q.done && !before[i].done);
  return { quests: after, newlyCompleted };
}

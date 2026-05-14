"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";

export type AchievementRow = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
};

export type UserAchievementRow = {
  achievement_id: string;
  unlocked_at: string;
};

function daysAgoISO(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/**
 * Devuelve catálogo de achievements junto a las desbloqueadas por el usuario.
 */
export async function listAchievementsForUser(userId: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return [];

  const [{ data: catalog }, { data: unlocked }] = await Promise.all([
    sb.from("achievements").select("*").order("rarity"),
    sb.from("user_achievements").select("achievement_id, unlocked_at").eq("user_id", userId),
  ]);

  const unlockedMap = new Map(
    ((unlocked ?? []) as UserAchievementRow[]).map((u) => [u.achievement_id, u.unlocked_at])
  );

  return ((catalog ?? []) as AchievementRow[]).map((a) => ({
    id: a.id,
    code: a.code,
    name: a.name,
    description: a.description ?? "",
    icon: a.icon,
    rarity: a.rarity,
    unlocked: unlockedMap.has(a.id),
    unlockedAt: unlockedMap.get(a.id),
  }));
}

export type Unlocked = { code: string; name: string };

/**
 * Comprueba TODAS las condiciones y desbloquea las que apliquen.
 * Devuelve los logros recién desbloqueados (para mostrar toasts).
 */
export async function checkAchievements(userId: string): Promise<Unlocked[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];

  // Leer estado en paralelo
  const [
    profileRes,
    habitsRes,
    logsRes,
    sessionsRes,
    workoutsRes,
    goalsRes,
    catalogRes,
    userAchRes,
  ] = await Promise.all([
    sb.from("profiles").select("level").eq("id", userId).maybeSingle(),
    sb.from("habits").select("id").eq("user_id", userId),
    sb.from("habit_logs").select("done_on").eq("user_id", userId).gte("done_on", daysAgoISO(60)),
    sb.from("study_sessions").select("minutes").eq("user_id", userId),
    sb.from("workouts").select("id").eq("user_id", userId),
    sb.from("finance_goals").select("saved").eq("user_id", userId),
    sb.from("achievements").select("id, code, name"),
    sb.from("user_achievements").select("achievement_id").eq("user_id", userId),
  ]);

  const level = profileRes.data?.level ?? 0;
  const habitsCount = habitsRes.data?.length ?? 0;
  const checkInsCount = logsRes.data?.length ?? 0;
  const studyMin = (sessionsRes.data ?? []).reduce((a: number, s: any) => a + (s.minutes ?? 0), 0);
  const workoutsCount = workoutsRes.data?.length ?? 0;
  const totalSaved = (goalsRes.data ?? []).reduce((a: number, g: any) => a + Number(g.saved ?? 0), 0);

  // racha
  const logSet = new Set((logsRes.data ?? []).map((l: any) => l.done_on as string));
  function streakFromSet(s: Set<string>) {
    let i = 0;
    let streak = 0;
    const today = daysAgoISO(0);
    if (!s.has(today) && s.has(daysAgoISO(1))) i = 1;
    while (s.has(daysAgoISO(i))) {
      streak++;
      i++;
    }
    return streak;
  }
  const streak = streakFromSet(logSet);

  const catalog = (catalogRes.data ?? []) as { id: string; code: string; name?: string }[];
  // catalogRes only selected (id, code) — pedimos también name
  const codeToInfo = new Map(catalog.map((c) => [c.code, c]));
  const alreadyUnlocked = new Set(
    (userAchRes.data ?? []).map((u: any) => u.achievement_id as string)
  );

  const conditions: Record<string, boolean> = {
    first_habit: habitsCount >= 1,
    first_check: checkInsCount >= 1,
    level_5: level >= 5,
    first_week: streak >= 7,
    streak_21: streak >= 21,
    level_10: level >= 10,
    study_100h: studyMin >= 100 * 60,
    gym_30: workoutsCount >= 30,
    save_1000: totalSaved >= 1000,
    level_20: level >= 20,
  };

  const toInsert: { user_id: string; achievement_id: string }[] = [];
  const newlyUnlocked: Unlocked[] = [];

  for (const [code, met] of Object.entries(conditions)) {
    if (!met) continue;
    const info = codeToInfo.get(code);
    if (!info) continue;
    if (alreadyUnlocked.has(info.id)) continue;
    toInsert.push({ user_id: userId, achievement_id: info.id });
    newlyUnlocked.push({ code, name: info.name ?? code });
  }

  if (toInsert.length) {
    await sb.from("user_achievements").insert(toInsert);
  }

  return newlyUnlocked;
}

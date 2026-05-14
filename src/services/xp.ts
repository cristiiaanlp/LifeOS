"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { levelFromXp, titleForLevel } from "@/lib/xp";
import type { StatKey } from "@/types";
import { checkAchievements, type Unlocked } from "./achievements";

const XP_PER_STAT_POINT = 40;
const CRIT_CHANCE = 0.08; // 8%

export type XpResult = {
  awarded: number;        // XP final aplicado tras crit + boost
  baseAmount: number;     // XP base que se pidió (positivo)
  crit: boolean;
  boostActive: boolean;
  newTotalXp: number;
  newLevel: number;
  leveledUp: boolean;
  newStatXp: number;
  newStatValue: number;
  newAchievements: Unlocked[];
};

/**
 * Aplica XP a perfil + stat con:
 *  - Critical hit aleatorio (8%): duplica el XP positivo.
 *  - XP boost activo (xp_boost_until > now): duplica el XP positivo.
 *    Si se combinan, multiplica x4.
 * Los XP negativos (al desmarcar un hábito/tarea) NO se duplican.
 */
export async function awardXp(
  userId: string,
  statKey: StatKey,
  amount: number
): Promise<XpResult | null> {
  const sb = getSupabaseBrowser();
  if (!sb || amount === 0) return null;

  const [{ data: profile }, { data: stat }] = await Promise.all([
    sb.from("profiles").select("xp, level, xp_boost_until").eq("id", userId).maybeSingle(),
    sb.from("user_stats").select("xp, value").eq("user_id", userId).eq("stat_key", statKey).maybeSingle(),
  ]);

  const prevXp = profile?.xp ?? 0;
  const prevLevel = profile?.level ?? 0;
  const prevStatXp = stat?.xp ?? 0;

  const boostActive = !!profile?.xp_boost_until && new Date(profile.xp_boost_until) > new Date();
  const crit = amount > 0 && Math.random() < CRIT_CHANCE;

  let awarded = amount;
  if (amount > 0) {
    if (crit) awarded *= 2;
    if (boostActive) awarded *= 2;
  }

  const newTotalXp = Math.max(0, prevXp + awarded);
  const newLevel = levelFromXp(newTotalXp);
  const newStatXp = Math.max(0, prevStatXp + awarded);
  const newStatValue = Math.min(100, Math.floor(newStatXp / XP_PER_STAT_POINT));

  await Promise.all([
    sb.from("profiles").update({
      xp: newTotalXp,
      level: newLevel,
      title: titleForLevel(newLevel),
    }).eq("id", userId),
    sb.from("user_stats").update({
      xp: newStatXp,
      value: newStatValue,
    }).eq("user_id", userId).eq("stat_key", statKey),
  ]);

  let newAchievements: Unlocked[] = [];
  try {
    newAchievements = await checkAchievements(userId);
  } catch {
    /* noop */
  }

  return {
    awarded,
    baseAmount: Math.abs(amount),
    crit,
    boostActive,
    newTotalXp,
    newLevel,
    leveledUp: newLevel > prevLevel,
    newStatXp,
    newStatValue,
    newAchievements,
  };
}

/**
 * Activa un XP boost (2x) durante `hours` horas a partir de ahora.
 */
export async function activateXpBoost(userId: string, hours: number = 24) {
  const sb = getSupabaseBrowser();
  if (!sb) return null;
  const until = new Date();
  until.setHours(until.getHours() + hours);
  const { error } = await sb
    .from("profiles")
    .update({ xp_boost_until: until.toISOString() })
    .eq("id", userId);
  if (error) throw error;
  return until.toISOString();
}

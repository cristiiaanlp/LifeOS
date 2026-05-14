"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function daysAgoISO(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/**
 * Calcula la racha global del usuario considerando streak_shields:
 *   - Un shield "absorbe" un día sin check-in.
 *   - Cada 7 días seguidos se gana 1 shield (max 3).
 * Devuelve: streak actual y cambios en shields para persistir.
 */
export async function recomputeStreakAndShields(userId: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return null;

  const { data: profile } = await sb
    .from("profiles")
    .select("streak, streak_shields")
    .eq("id", userId)
    .maybeSingle();

  const { data: logs } = await sb
    .from("habit_logs")
    .select("done_on")
    .eq("user_id", userId)
    .gte("done_on", daysAgoISO(120));

  const set = new Set((logs ?? []).map((l: any) => l.done_on as string));

  let shieldsAvailable = profile?.streak_shields ?? 0;
  const startsToday = set.has(todayISO());
  let i = startsToday ? 0 : 1; // permitir comenzar desde ayer
  // si ni hoy ni ayer, racha 0
  if (!startsToday && !set.has(daysAgoISO(1))) {
    return { streak: 0, shields: shieldsAvailable };
  }
  let streak = 0;
  let shieldsConsumed = 0;
  // Recorremos hacia atrás. Si un día falta, gastamos shield (máx 1 por consulta).
  // Máx 1 gasto para no convertir shields en "vidas infinitas" — sólo perdona un hueco.
  let allowedGaps = Math.min(1, shieldsAvailable);
  while (true) {
    const date = daysAgoISO(i);
    if (set.has(date)) {
      streak++;
      i++;
    } else if (allowedGaps > 0) {
      allowedGaps--;
      shieldsConsumed++;
      i++; // saltamos ese día, la racha sigue
    } else {
      break;
    }
    if (i > 365) break;
  }

  // ¿Otorga shield? Por cada 7 días de racha activa, máx 3 shields totales.
  const earned = Math.max(0, Math.floor(streak / 7) - Math.floor((profile?.streak ?? 0) / 7));
  let shieldsAfter = Math.min(3, shieldsAvailable - shieldsConsumed + earned);
  if (shieldsAfter < 0) shieldsAfter = 0;

  if (shieldsAfter !== shieldsAvailable || streak !== (profile?.streak ?? 0)) {
    await sb
      .from("profiles")
      .update({ streak, streak_shields: shieldsAfter })
      .eq("id", userId);
  }

  return { streak, shields: shieldsAfter, shieldsConsumed, earned };
}

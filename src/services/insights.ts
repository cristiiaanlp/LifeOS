"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";

export type Insight = {
  id: string;
  tone: "brand" | "magenta" | "aurora" | "xp";
  title: string;
  detail: string;
};

function daysAgoISO(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

/**
 * Genera 2-4 insights basados en patrones de datos del usuario.
 */
export async function getInsights(userId: string): Promise<Insight[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];

  const since = daysAgoISO(60);
  const [logsRes, sessionsRes, workoutsRes, profileRes] = await Promise.all([
    sb.from("habit_logs").select("done_on").eq("user_id", userId).gte("done_on", since),
    sb.from("study_sessions").select("date, minutes").eq("user_id", userId).gte("date", since),
    sb.from("workouts").select("date, minutes").eq("user_id", userId).gte("date", since),
    sb.from("profiles").select("level, xp, streak").eq("id", userId).maybeSingle(),
  ]);

  const insights: Insight[] = [];

  // 1) Mejor día de la semana (por nº de check-ins)
  const logs = (logsRes.data ?? []) as Array<{ done_on: string }>;
  if (logs.length >= 5) {
    const byDow: number[] = [0, 0, 0, 0, 0, 0, 0];
    for (const l of logs) byDow[new Date(l.done_on).getDay()]++;
    const max = Math.max(...byDow);
    const idx = byDow.indexOf(max);
    if (max >= 2) {
      insights.push({
        id: "best_day",
        tone: "brand",
        title: `Tu mejor día es ${WEEKDAYS[idx]}`,
        detail: `Has marcado check-ins ${max} veces. Aprovecha ese impulso para reforzar tus hábitos clave.`,
      });
    }
  }

  // 2) Mejor franja para estudiar (mañana / tarde / noche)
  const sessions = (sessionsRes.data ?? []) as Array<{ date: string; minutes: number }>;
  if (sessions.length >= 3) {
    const totalMin = sessions.reduce((a, s) => a + s.minutes, 0);
    insights.push({
      id: "study_total",
      tone: "magenta",
      title: `${(totalMin / 60).toFixed(1)} h estudiadas en 60 días`,
      detail: `Promedio de ${(totalMin / sessions.length).toFixed(0)} min por sesión. Mantén consistencia.`,
    });
  }

  // 3) Volumen fitness
  const workouts = (workoutsRes.data ?? []) as Array<{ date: string; minutes: number }>;
  if (workouts.length >= 3) {
    const totalMin = workouts.reduce((a, w) => a + w.minutes, 0);
    const last7 = workouts.filter((w) => w.date >= daysAgoISO(7)).length;
    insights.push({
      id: "fitness",
      tone: "aurora",
      title: `${workouts.length} entrenamientos · ${last7} esta semana`,
      detail: `${totalMin} min totales. Tu stat de Fuerza crece +1 por cada 40 XP acumulados.`,
    });
  }

  // 4) Cerca de subir de nivel
  const xp = profileRes.data?.xp ?? 0;
  const level = profileRes.data?.level ?? 0;
  const nextLevelXp = 100 * (level + 1) * (level + 1);
  const remaining = nextLevelXp - xp;
  if (remaining > 0 && remaining <= 100) {
    insights.push({
      id: "near_level",
      tone: "xp",
      title: `A ${remaining} XP de nivel ${level + 1}`,
      detail: `Una sesión de estudio o un entreno te suben hoy mismo.`,
    });
  }

  // 5) Sin actividad ayer
  const yesterday = daysAgoISO(1);
  const today = daysAgoISO(0);
  const yesterdayActive = logs.some((l) => l.done_on === yesterday);
  const todayActive = logs.some((l) => l.done_on === today);
  if (!yesterdayActive && !todayActive && (profileRes.data?.streak ?? 0) > 0) {
    insights.push({
      id: "save_streak",
      tone: "magenta",
      title: "Tu racha está en peligro",
      detail: "Marca un hábito hoy para no perderla. Cualquiera vale.",
    });
  }

  return insights.slice(0, 4);
}

// Reglas claras Free vs Pro. Una única fuente de verdad.

export type PlanKey = "free" | "pro";

export interface PlanLimits {
  habitsMax: number;            // hábitos activos
  goalsMax: number;             // objetivos financieros activos
  coachHourly: number;          // mensajes por hora al Coach IA
  shieldsMax: number;           // máximo de escudos de racha acumulables
  xpBoost: boolean;             // activar boost x2
  premiumThemes: boolean;       // paletas adicionales
  exportData: boolean;          // export CSV
  advancedInsights: boolean;    // insights extra y predicciones
  customHabitIcons: boolean;    // banco de iconos extendido
  prioritySupport: boolean;
}

export const PLANS: Record<PlanKey, PlanLimits> = {
  free: {
    habitsMax: 5,
    goalsMax: 1,
    coachHourly: 5,
    shieldsMax: 1,
    xpBoost: false,
    premiumThemes: false,
    exportData: false,
    advancedInsights: false,
    customHabitIcons: false,
    prioritySupport: false,
  },
  pro: {
    habitsMax: Infinity,
    goalsMax: Infinity,
    coachHourly: 60,
    shieldsMax: 5,
    xpBoost: true,
    premiumThemes: true,
    exportData: true,
    advancedInsights: true,
    customHabitIcons: true,
    prioritySupport: true,
  },
};

export const PRO_PRICE_EUR = 4.99;
export const PRO_CURRENCY = "EUR";

/** Etiqueta humana para upsells. */
export function planLabel(plan: PlanKey) {
  return plan === "pro" ? "LifeOS Pro" : "LifeOS Free";
}

/** Activo si pro_until es null/futuro. */
export function isProActive(profile: { isPro?: boolean; proUntil?: string }): boolean {
  if (!profile.isPro) return false;
  if (!profile.proUntil) return true; // sin fecha → indefinido (admin)
  return new Date(profile.proUntil) > new Date();
}

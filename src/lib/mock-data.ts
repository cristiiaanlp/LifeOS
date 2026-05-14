import type {
  Achievement,
  BodyMetric,
  FinanceGoal,
  Habit,
  Stat,
  StudySession,
  Task,
  Transaction,
  UserProfile,
  Workout,
} from "@/types";
import { totalXpForLevel, titleForLevel, xpProgress } from "./xp";

// ---- USER ----
const USER_TOTAL_XP = 14820;
const { level, into, need } = xpProgress(USER_TOTAL_XP);

export const user: UserProfile = {
  id: "u_demo",
  name: "Álex",
  handle: "@alex",
  title: titleForLevel(level),
  level,
  xp: USER_TOTAL_XP,
  xpIntoLevel: into,
  xpForNextLevel: need,
  streak: 23,
  streakShields: 2,
  isPro: true,
  joinedAt: "2026-01-04",
};

// ---- STATS ----
export const stats: Stat[] = [
  { key: "discipline",   label: "Disciplina",    value: 78, xp: 3200, color: "#06B6D4" }, // cyan profundo
  { key: "strength",     label: "Fuerza",        value: 64, xp: 2100, color: "#FB7185" }, // coral
  { key: "intelligence", label: "Inteligencia",  value: 81, xp: 3950, color: "#A855F7" }, // violeta
  { key: "health",       label: "Salud",         value: 70, xp: 2400, color: "#22F1B5" }, // menta
  { key: "finance",      label: "Finanzas",      value: 55, xp: 1620, color: "#FBBF24" }, // oro suave
  { key: "productivity", label: "Productividad", value: 73, xp: 2800, color: "#10B981" }, // esmeralda
];

// ---- HABITS ----
function genHistory(prob = 0.78, len = 35): number[] {
  // deterministic-ish based on prob: alternate done streaks
  const arr: number[] = [];
  let r = prob * 1000;
  for (let i = 0; i < len; i++) {
    r = (r * 9301 + 49297) % 233280;
    const v = r / 233280;
    arr.push(v < prob ? 1 : 0);
  }
  return arr;
}

export const habits: Habit[] = [
  {
    id: "h_gym",
    name: "Entrenar 45 min",
    icon: "Dumbbell",
    color: "#FB7185",
    cadence: "daily",
    difficulty: "dificil",
    effort: "md",
    xpReward: 84, // 15 × 3.5 × 1.6
    stat: "strength",
    streak: 12,
    bestStreak: 27,
    history: genHistory(0.82),
    doneToday: true,
  },
  {
    id: "h_study",
    name: "Estudiar 90 min",
    icon: "BookOpen",
    color: "#A855F7",
    cadence: "daily",
    difficulty: "dificil",
    effort: "lg",
    xpReward: 105, // 15 × 3.5 × 2.0
    stat: "intelligence",
    streak: 18,
    bestStreak: 31,
    history: genHistory(0.88),
    doneToday: true,
  },
  {
    id: "h_read",
    name: "Leer 20 páginas",
    icon: "BookMarked",
    color: "#06B6D4",
    cadence: "daily",
    difficulty: "medio",
    effort: "sm",
    xpReward: 39, // 15 × 2 × 1.3
    stat: "intelligence",
    streak: 7,
    bestStreak: 14,
    history: genHistory(0.72),
    doneToday: false,
  },
  {
    id: "h_sleep",
    name: "Dormir 7h+",
    icon: "Moon",
    color: "#22F1B5",
    cadence: "daily",
    difficulty: "medio",
    effort: "lg",
    xpReward: 60, // 15 × 2 × 2
    stat: "health",
    streak: 5,
    bestStreak: 22,
    history: genHistory(0.7),
    doneToday: false,
  },
  {
    id: "h_save",
    name: "Sin gastos impulsivos",
    icon: "PiggyBank",
    color: "#FBBF24",
    cadence: "daily",
    difficulty: "medio",
    effort: "xs",
    xpReward: 30, // 15 × 2 × 1
    stat: "finance",
    streak: 9,
    bestStreak: 16,
    history: genHistory(0.74),
    doneToday: true,
  },
  {
    id: "h_meditate",
    name: "Meditar 10 min",
    icon: "Leaf",
    color: "#10B981",
    cadence: "daily",
    difficulty: "facil",
    effort: "xs",
    xpReward: 15, // 15 × 1 × 1
    stat: "discipline",
    streak: 4,
    bestStreak: 19,
    history: genHistory(0.65),
    doneToday: false,
  },
];

// ---- TASKS ----
function todayAt(h: number, m = 0) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

export const tasks: Task[] = [
  { id: "t1", title: "Clase Cálculo II",            category: "estudio",  priority: "high", startsAt: todayAt(9),  endsAt: todayAt(11),    durationMin: 120, done: true,  difficulty: "dificil", effort: "lg", xpReward: 105 },
  { id: "t2", title: "Repasar álgebra lineal",      category: "estudio",  priority: "med",  startsAt: todayAt(12), endsAt: todayAt(13, 30), durationMin: 90,  done: true,  difficulty: "dificil", effort: "lg", xpReward: 105 },
  { id: "t3", title: "Push day · 45 min",           category: "gym",      priority: "high", startsAt: todayAt(17), endsAt: todayAt(18),    durationMin: 60,  done: false, difficulty: "dificil", effort: "md", xpReward: 84  },
  { id: "t4", title: "Reunión proyecto Nova",       category: "trabajo",  priority: "med",  startsAt: todayAt(19), endsAt: todayAt(19, 30), durationMin: 30,  done: false, difficulty: "medio",   effort: "sm", xpReward: 39  },
  { id: "t5", title: "Lectura · Atomic Habits cap. 6", category: "personal", priority: "low", startsAt: todayAt(22), endsAt: todayAt(22, 30), durationMin: 30, done: false, difficulty: "medio",   effort: "sm", xpReward: 39  },
];

// ---- STUDY ----
function dateNDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const studySessions: StudySession[] = Array.from({ length: 30 }).flatMap((_, i) => {
  const date = dateNDaysAgo(29 - i);
  const a = [
    { id: `s_${i}_1`, subject: "Cálculo II", minutes: 30 + (i % 5) * 15, date },
    { id: `s_${i}_2`, subject: "Programación", minutes: i % 3 === 0 ? 0 : 25 + (i % 4) * 10, date },
    { id: `s_${i}_3`, subject: "Inglés", minutes: i % 2 === 0 ? 20 : 0, date },
  ].filter((s) => s.minutes > 0);
  return a;
});

export const subjects = [
  { name: "Cálculo II",   color: "#A855F7", weekHours: 8.5 },
  { name: "Programación", color: "#06B6D4", weekHours: 6.2 },
  { name: "Inglés",       color: "#22F1B5", weekHours: 3.4 },
  { name: "Historia",     color: "#FBBF24", weekHours: 1.8 },
];

// ---- FITNESS ----
export const workouts: Workout[] = Array.from({ length: 14 }).map((_, i) => ({
  id: `w_${i}`,
  type: ["Push", "Pull", "Legs", "Cardio", "Push", "Pull", "Legs"][i % 7],
  date: dateNDaysAgo(13 - i),
  minutes: 35 + ((i * 7) % 30),
  calories: 280 + ((i * 53) % 220),
  prs: i === 3 ? ["Banca 90kg x5"] : i === 9 ? ["Sentadilla 120kg x3"] : undefined,
}));

export const bodyMetrics: BodyMetric[] = Array.from({ length: 12 }).map((_, i) => ({
  date: dateNDaysAgo(77 - i * 7),
  weightKg: 80.5 - i * 0.35 + ((i % 3) - 1) * 0.2,
  bodyFat: 18 - i * 0.25,
}));

export const prs = [
  { lift: "Banca", value: 92.5, unit: "kg", trend: 3.5 },
  { lift: "Sentadilla", value: 125, unit: "kg", trend: 5 },
  { lift: "Peso muerto", value: 150, unit: "kg", trend: 7.5 },
  { lift: "Dominadas", value: 14, unit: "reps", trend: 2 },
];

// ---- FINANCE ----
export const financeGoals: FinanceGoal[] = [
  { id: "g1", name: "PC Gaming",  emoji: "🖥️", target: 1800, saved: 1180, monthly: 120 },
  { id: "g2", name: "Coche",      emoji: "🚗", target: 6000, saved: 2240, monthly: 250, deadline: "2026-12-01" },
  { id: "g3", name: "Mudanza",    emoji: "📦", target: 3500, saved: 900,  monthly: 180 },
  { id: "g4", name: "Viaje Japón",emoji: "🗾", target: 2500, saved: 1820, monthly: 150 },
];

export const transactions: Transaction[] = [
  { id: "tx1", date: dateNDaysAgo(0), label: "Café", amount: -3.4, category: "Comida" },
  { id: "tx2", date: dateNDaysAgo(0), label: "Gym mensual", amount: -29.9, category: "Salud" },
  { id: "tx3", date: dateNDaysAgo(1), label: "Sueldo prácticas", amount: 480, category: "Ingresos" },
  { id: "tx4", date: dateNDaysAgo(1), label: "Cena con amigos", amount: -22, category: "Ocio" },
  { id: "tx5", date: dateNDaysAgo(2), label: "Libros", amount: -34, category: "Estudio" },
  { id: "tx6", date: dateNDaysAgo(3), label: "Supermercado", amount: -56.2, category: "Comida" },
  { id: "tx7", date: dateNDaysAgo(4), label: "Transporte", amount: -18, category: "Movilidad" },
];

// ---- ACHIEVEMENTS ----
export const achievements: Achievement[] = [
  { id: "a1", name: "Primera semana", description: "7 días de racha", icon: "Flame", unlocked: true, unlockedAt: dateNDaysAgo(16), rarity: "common" },
  { id: "a2", name: "Constante", description: "21 días seguidos", icon: "Sparkles", unlocked: true, unlockedAt: dateNDaysAgo(2), rarity: "rare" },
  { id: "a3", name: "Estudiante disciplinado", description: "100h estudiadas", icon: "GraduationCap", unlocked: true, unlockedAt: dateNDaysAgo(8), rarity: "rare" },
  { id: "a4", name: "Monje del Gym", description: "30 entrenamientos", icon: "Dumbbell", unlocked: false, rarity: "epic" },
  { id: "a5", name: "Maestro del Ahorro", description: "1.000€ ahorrados", icon: "PiggyBank", unlocked: true, unlockedAt: dateNDaysAgo(20), rarity: "epic" },
  { id: "a6", name: "Leyenda", description: "Nivel 20 alcanzado", icon: "Crown", unlocked: false, rarity: "legendary" },
];

// ---- WEEKLY XP CHART ----
export const weeklyXp = [
  { day: "Lun", xp: 220 },
  { day: "Mar", xp: 310 },
  { day: "Mié", xp: 180 },
  { day: "Jue", xp: 390 },
  { day: "Vie", xp: 420 },
  { day: "Sáb", xp: 510 },
  { day: "Dom", xp: 340 },
];

export const monthlyHeatmap = (() => {
  // 12 cols x 7 rows = 84 days
  const cells: { date: string; level: 0 | 1 | 2 | 3 | 4 }[] = [];
  let r = 9;
  for (let i = 83; i >= 0; i--) {
    r = (r * 9301 + 49297) % 233280;
    const v = r / 233280;
    const lvl: 0 | 1 | 2 | 3 | 4 = v < 0.18 ? 0 : v < 0.45 ? 1 : v < 0.7 ? 2 : v < 0.9 ? 3 : 4;
    cells.push({ date: dateNDaysAgo(i), level: lvl });
  }
  return cells;
})();

export { totalXpForLevel };

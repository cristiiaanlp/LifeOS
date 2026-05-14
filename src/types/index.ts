export type StatKey =
  | "discipline"
  | "strength"
  | "intelligence"
  | "health"
  | "finance"
  | "productivity";

export interface Stat {
  key: StatKey;
  label: string;
  value: number; // 0-100 (current level proxy)
  xp: number; // total XP for this stat
  color: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  avatarUrl?: string;
  title: string;
  level: number;
  xp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  streak: number;
  streakShields: number;
  xpBoostUntil?: string;
  isPro: boolean;
  proUntil?: string;
  theme?: string;
  joinedAt: string;
}

export type HabitCadence = "daily" | "weekdays" | "weekly";

export type Difficulty = "facil" | "medio" | "dificil" | "extremo";
export type Effort = "xs" | "sm" | "md" | "lg";

export interface Habit {
  id: string;
  name: string;
  icon: string; // lucide name
  color: string;
  cadence: HabitCadence;
  difficulty: Difficulty;
  effort: Effort;
  xpReward: number; // derivado de difficulty × effort, no editable directamente
  stat: StatKey;
  streak: number;
  bestStreak: number;
  history: number[];
  doneToday: boolean;
}

export interface Task {
  id: string;
  title: string;
  category: "trabajo" | "estudio" | "gym" | "personal" | "casa";
  priority: "low" | "med" | "high";
  startsAt?: string; // ISO time today
  endsAt?: string;
  durationMin?: number;
  difficulty: Difficulty;
  effort: Effort;
  done: boolean;
  xpReward: number; // derivado de difficulty × effort
}

export interface StudySession {
  id: string;
  subject: string;
  minutes: number;
  date: string; // ISO date
  notes?: string;
}

export interface Workout {
  id: string;
  type: string;
  date: string;
  minutes: number;
  calories: number;
  prs?: string[];
}

export interface BodyMetric {
  date: string;
  weightKg: number;
  bodyFat?: number;
}

export interface FinanceGoal {
  id: string;
  name: string;
  emoji: string;
  target: number;
  saved: number;
  monthly: number; // monthly contribution
  deadline?: string;
}

export interface Transaction {
  id: string;
  date: string;
  label: string;
  amount: number; // negative = expense, positive = income
  category: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export interface CoachMessage {
  id: string;
  role: "coach" | "user";
  text: string;
  at: string;
}

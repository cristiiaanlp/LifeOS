// Sistema anti-trampas: el XP no se elige, se deriva.
// El usuario sólo describe la realidad del hábito/tarea (dificultad + esfuerzo).
// El sistema aplica una fórmula fija que iguala a todos los jugadores.

export type Difficulty = "facil" | "medio" | "dificil" | "extremo";
export type Effort = "xs" | "sm" | "md" | "lg";

export const DIFFICULTIES: {
  key: Difficulty;
  label: string;
  example: string;
  mult: number;
  color: string;
}[] = [
  { key: "facil",   label: "Fácil",   example: "Beber agua, salir de casa",      mult: 1.0, color: "#22F1B5" },
  { key: "medio",   label: "Medio",   example: "Leer, meditar, dormir bien",     mult: 2.0, color: "#3B82F6" },
  { key: "dificil", label: "Difícil", example: "Entrenar fuerte, estudiar serio", mult: 3.5, color: "#A855F7" },
  { key: "extremo", label: "Extremo", example: "Maratón, ayuno, examen duro",     mult: 5.0, color: "#FF2E9F" },
];

export const EFFORTS: {
  key: Effort;
  label: string;
  range: string;
  mult: number;
}[] = [
  { key: "xs", label: "Mini",   range: "< 15 min",   mult: 1.0 },
  { key: "sm", label: "Corto",  range: "15–30 min",  mult: 1.3 },
  { key: "md", label: "Medio",  range: "30–60 min",  mult: 1.6 },
  { key: "lg", label: "Largo",  range: "60+ min",    mult: 2.0 },
];

const BASE_XP = 15;

export function computeXp(difficulty: Difficulty, effort: Effort): number {
  const d = DIFFICULTIES.find((x) => x.key === difficulty)?.mult ?? 1;
  const e = EFFORTS.find((x) => x.key === effort)?.mult ?? 1;
  return Math.round(BASE_XP * d * e);
}

export function difficultyMeta(d: Difficulty) {
  return DIFFICULTIES.find((x) => x.key === d) ?? DIFFICULTIES[1];
}

export function effortMeta(e: Effort) {
  return EFFORTS.find((x) => x.key === e) ?? EFFORTS[0];
}

// XP / Level curve. Smooth quadratic so each level needs ~ a bit more.
// totalXpForLevel(L) = 100 * L^2  (so L1=100, L2=400, L3=900...)
// xpForNextLevel(L) = totalXpForLevel(L+1) - totalXpForLevel(L)

export function totalXpForLevel(level: number) {
  return 100 * level * level;
}

export function levelFromXp(totalXp: number) {
  // inverse of totalXpForLevel
  const level = Math.floor(Math.sqrt(totalXp / 100));
  return Math.max(0, level);
}

export function xpProgress(totalXp: number) {
  const level = levelFromXp(totalXp);
  const base = totalXpForLevel(level);
  const next = totalXpForLevel(level + 1);
  const into = totalXp - base;
  const need = next - base;
  return { level, into, need, progress: need > 0 ? into / need : 0 };
}

export const TITLE_THRESHOLDS: { minLevel: number; title: string }[] = [
  { minLevel: 0, title: "Aprendiz" },
  { minLevel: 3, title: "Constante" },
  { minLevel: 6, title: "Estudiante disciplinado" },
  { minLevel: 9, title: "Monje del Gym" },
  { minLevel: 12, title: "Maestro del Ahorro" },
  { minLevel: 16, title: "Operador de Élite" },
  { minLevel: 20, title: "Leyenda" },
];

export function titleForLevel(level: number) {
  let title = TITLE_THRESHOLDS[0].title;
  for (const t of TITLE_THRESHOLDS) if (level >= t.minLevel) title = t.title;
  return title;
}

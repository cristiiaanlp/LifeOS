// Helpers de fecha que respetan la zona horaria LOCAL del usuario.
// `toISOString().slice(0,10)` da UTC → en España a las 23h sería ya "mañana" en UTC.
// Estas funciones evitan ese off-by-one day bug.

export function todayLocal(): string {
  const d = new Date();
  return ymdLocal(d);
}

export function ymdLocal(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysAgoLocal(n: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return ymdLocal(d);
}

export function startOfDayISO(date = new Date()): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function endOfDayISO(date = new Date()): string {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";

function toCsv(rows: Record<string, unknown>[], columns: string[]) {
  if (rows.length === 0) return columns.join(",") + "\n";
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };
  const head = columns.join(",");
  const body = rows.map((r) => columns.map((c) => escape(r[c])).join(",")).join("\n");
  return head + "\n" + body + "\n";
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Exporta TODOS los datos del usuario en varios CSV concatenados (multi-sheet).
 * Devuelve cuántas filas exportó.
 */
export async function exportAllData(userId: string): Promise<{ rows: number; tables: number }> {
  const sb = getSupabaseBrowser();
  if (!sb) return { rows: 0, tables: 0 };

  const tables = [
    "profiles", "user_stats", "habits", "habit_logs", "tasks",
    "study_sessions", "workouts", "body_metrics", "finance_goals",
    "transactions", "user_achievements", "daily_quests",
  ];

  let totalRows = 0;
  let chunks: string[] = [];
  for (const t of tables) {
    const filter = t === "profiles" ? "id" : "user_id";
    const value = userId;
    const { data, error } = await sb.from(t).select("*").eq(filter, value);
    if (error) continue;
    const rows = (data ?? []) as Record<string, unknown>[];
    if (rows.length === 0) continue;
    totalRows += rows.length;
    const cols = Object.keys(rows[0]);
    chunks.push(`# ${t}\n` + toCsv(rows, cols));
  }

  const fileName = `lifeos-export-${new Date().toISOString().slice(0, 10)}.csv`;
  download(fileName, chunks.join("\n\n"));
  return { rows: totalRows, tables: chunks.length };
}

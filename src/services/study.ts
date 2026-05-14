"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import type { StudySession } from "@/types";

type Row = {
  id: string;
  user_id: string;
  subject: string;
  minutes: number;
  date: string;
  notes: string | null;
  created_at: string;
};

export async function listStudySessions(userId: string): Promise<StudySession[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("study_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as Row[]).map((r) => ({
    id: r.id,
    subject: r.subject,
    minutes: r.minutes,
    date: r.date,
    notes: r.notes ?? undefined,
  }));
}

export type CreateStudyInput = {
  subject: string;
  minutes: number;
  date: string; // YYYY-MM-DD
  notes?: string;
};

export async function createStudySession(userId: string, input: CreateStudyInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const { data, error } = await sb
    .from("study_sessions")
    .insert({
      user_id: userId,
      subject: input.subject,
      minutes: input.minutes,
      date: input.date,
      notes: input.notes ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Row;
}

export async function deleteStudySession(id: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("study_sessions").delete().eq("id", id);
  if (error) throw error;
}

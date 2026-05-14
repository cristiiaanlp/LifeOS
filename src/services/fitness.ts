"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import type { BodyMetric, Workout } from "@/types";

type WkRow = {
  id: string;
  user_id: string;
  type: string;
  date: string;
  minutes: number;
  calories: number;
  prs: string[] | null;
  created_at: string;
};

type BmRow = {
  id: string;
  user_id: string;
  date: string;
  weight_kg: number;
  body_fat: number | null;
  created_at: string;
};

export async function listWorkouts(userId: string): Promise<Workout[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("workouts")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as WkRow[]).map((r) => ({
    id: r.id,
    type: r.type,
    date: r.date,
    minutes: r.minutes,
    calories: r.calories ?? 0,
    prs: r.prs ?? undefined,
  }));
}

export type CreateWorkoutInput = {
  type: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  calories: number;
  prs?: string[];
};

export async function createWorkout(userId: string, input: CreateWorkoutInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const { data, error } = await sb
    .from("workouts")
    .insert({
      user_id: userId,
      type: input.type,
      date: input.date,
      minutes: input.minutes,
      calories: input.calories,
      prs: input.prs ?? [],
    })
    .select()
    .single();
  if (error) throw error;
  return data as WkRow;
}

export async function listBodyMetrics(userId: string): Promise<BodyMetric[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("body_metrics")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as BmRow[]).map((r) => ({
    date: r.date,
    weightKg: r.weight_kg,
    bodyFat: r.body_fat ?? undefined,
  }));
}

export type CreateBodyMetricInput = {
  date: string;
  weightKg: number;
  bodyFat?: number;
};

export async function deleteWorkout(id: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("workouts").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteBodyMetric(id: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("body_metrics").delete().eq("id", id);
  if (error) throw error;
}

export async function createBodyMetric(userId: string, input: CreateBodyMetricInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const { data, error } = await sb
    .from("body_metrics")
    .insert({
      user_id: userId,
      date: input.date,
      weight_kg: input.weightKg,
      body_fat: input.bodyFat ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as BmRow;
}

"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import type { FinanceGoal, Transaction } from "@/types";

type GoalRow = {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  target: number;
  saved: number;
  monthly: number;
  deadline: string | null;
  created_at: string;
};

type TxRow = {
  id: string;
  user_id: string;
  date: string;
  label: string;
  amount: number;
  category: string;
  created_at: string;
};

export async function listGoals(userId: string): Promise<FinanceGoal[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("finance_goals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as GoalRow[]).map((r) => ({
    id: r.id,
    name: r.name,
    emoji: r.emoji,
    target: Number(r.target),
    saved: Number(r.saved),
    monthly: Number(r.monthly),
    deadline: r.deadline ?? undefined,
  }));
}

export type CreateGoalInput = {
  name: string;
  emoji: string;
  target: number;
  saved: number;
  monthly: number;
  deadline?: string;
};

export async function createGoal(userId: string, input: CreateGoalInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const { data, error } = await sb
    .from("finance_goals")
    .insert({
      user_id: userId,
      name: input.name,
      emoji: input.emoji,
      target: input.target,
      saved: input.saved,
      monthly: input.monthly,
      deadline: input.deadline ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as GoalRow;
}

export async function updateGoalSaved(goalId: string, saved: number) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("finance_goals").update({ saved }).eq("id", goalId);
  if (error) throw error;
}

export type UpdateGoalInput = Partial<CreateGoalInput>;

export async function updateGoal(goalId: string, input: UpdateGoalInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name;
  if (input.emoji !== undefined) payload.emoji = input.emoji;
  if (input.target !== undefined) payload.target = input.target;
  if (input.saved !== undefined) payload.saved = input.saved;
  if (input.monthly !== undefined) payload.monthly = input.monthly;
  if (input.deadline !== undefined) payload.deadline = input.deadline ?? null;
  const { error } = await sb.from("finance_goals").update(payload).eq("id", goalId);
  if (error) throw error;
}

export async function deleteTransaction(id: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("transactions").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteGoal(goalId: string) {
  const sb = getSupabaseBrowser();
  if (!sb) return;
  const { error } = await sb.from("finance_goals").delete().eq("id", goalId);
  if (error) throw error;
}

export async function listTransactions(userId: string, limit = 50): Promise<Transaction[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("transactions")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as TxRow[]).map((r) => ({
    id: r.id,
    date: r.date,
    label: r.label,
    amount: Number(r.amount),
    category: r.category,
  }));
}

export type CreateTransactionInput = {
  date: string;
  label: string;
  amount: number;
  category: string;
};

export async function createTransaction(userId: string, input: CreateTransactionInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const { data, error } = await sb
    .from("transactions")
    .insert({
      user_id: userId,
      date: input.date,
      label: input.label,
      amount: input.amount,
      category: input.category,
    })
    .select()
    .single();
  if (error) throw error;
  return data as TxRow;
}

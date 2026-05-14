"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";

export type UpdateProfileInput = {
  name?: string;
  handle?: string;
};

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const sb = getSupabaseBrowser();
  if (!sb) throw new Error("Supabase no configurado");
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name;
  if (input.handle !== undefined) payload.handle = input.handle;
  const { error } = await sb.from("profiles").update(payload).eq("id", userId);
  if (error) throw error;
}

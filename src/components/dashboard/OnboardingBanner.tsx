"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Sparkles, X } from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { getSupabaseBrowser } from "@/lib/supabase/client";

interface Step {
  id: string;
  label: string;
  href: string;
  done: boolean;
}

const DISMISS_KEY = "lifeos:onboarding:dismissed";

export function OnboardingBanner() {
  const { profile, isDemo, dataVersion } = useUser();
  const [dismissed, setDismissed] = useState(false);
  const [steps, setSteps] = useState<Step[] | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
    }
  }, []);

  const computeSteps = useCallback(async () => {
    if (isDemo) {
      setSteps(null);
      return;
    }
    const sb = getSupabaseBrowser();
    if (!sb) return;

    const [habits, tasks, sessions, goals] = await Promise.all([
      sb.from("habits").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
      sb.from("tasks").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
      sb.from("study_sessions").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
      sb.from("finance_goals").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
    ]);

    setSteps([
      { id: "habit",   label: "Crea tu primer hábito",         href: "/habits",  done: (habits.count ?? 0) > 0 },
      { id: "task",    label: "Añade una tarea al planner",    href: "/planner", done: (tasks.count ?? 0) > 0 },
      { id: "study",   label: "Registra una sesión de estudio",href: "/study",   done: (sessions.count ?? 0) > 0 },
      { id: "goal",    label: "Define un objetivo financiero", href: "/finance", done: (goals.count ?? 0) > 0 },
    ]);
  }, [isDemo, profile.id]);

  useEffect(() => {
    computeSteps();
  }, [computeSteps, dataVersion]);

  if (dismissed || !steps) return null;
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null; // ya completó el onboarding

  function close() {
    setDismissed(true);
    if (typeof window !== "undefined") localStorage.setItem(DISMISS_KEY, "1");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card relative mb-4 overflow-hidden p-5"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand/20 blur-3xl" />
      <button
        onClick={close}
        className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-lg text-ink-dim hover:bg-white/[0.05] hover:text-ink"
        title="No mostrar más"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <div className="relative flex items-start gap-3 pr-8">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/15 ring-1 ring-brand/30">
          <Sparkles className="h-5 w-5 text-brand" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">¡Bienvenido a LifeOS, {profile.name}!</div>
          <p className="text-[11px] text-ink-dim">
            Completa estos pasos para empezar a subir de nivel · {done}/{steps.length}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {steps.map((s) => (
              <Link
                key={s.id}
                href={s.href}
                className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5 text-xs transition hover:border-brand/30 hover:bg-brand/5"
              >
                <span
                  className={
                    "grid h-4 w-4 place-items-center rounded-full ring-1 " +
                    (s.done
                      ? "bg-success/30 ring-success/50 text-emerald-200"
                      : "bg-white/[0.03] ring-white/10")
                  }
                >
                  {s.done && <Check className="h-2.5 w-2.5" />}
                </span>
                <span className={s.done ? "text-ink-dim line-through" : "text-ink-muted"}>{s.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

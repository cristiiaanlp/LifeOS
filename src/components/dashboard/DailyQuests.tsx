"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, Sparkles } from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { getTodayQuests, type Quest } from "@/services/quests";
import { ProgressBar } from "@/components/ui/ProgressBar";

export function DailyQuests() {
  const { profile, isDemo, dataVersion } = useUser();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) {
      // Modo demo: quests fijas simuladas
      setQuests([
        { code: "complete_3_habits", label: "Cierra 3 hábitos hoy", description: "", target: 3, progress: 2, xp: 60, done: false, emoji: "🔥" },
        { code: "study_25", label: "Estudia 25 minutos", description: "", target: 25, progress: 25, xp: 70, done: true, emoji: "📚" },
        { code: "complete_2_tasks", label: "Cumple 2 tareas", description: "", target: 2, progress: 1, xp: 50, done: false, emoji: "✅" },
      ]);
      return;
    }
    const data = await getTodayQuests(profile.id);
    setQuests(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  if (loading) {
    return (
      <div className="card animate-pulse p-5">
        <div className="mb-4 h-4 w-32 rounded bg-white/5" />
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-white/[0.03]" />
          ))}
        </div>
      </div>
    );
  }

  if (quests.length === 0) return null;

  const done = quests.filter((q) => q.done).length;
  const totalXp = quests.filter((q) => q.done).reduce((a, b) => a + b.xp, 0);
  const totalPossible = quests.reduce((a, b) => a + b.xp, 0);

  return (
    <div className="card relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-xp/25 blur-3xl" />
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-xp/15 ring-1 ring-xp/30">
            <Target className="h-4 w-4 text-xp" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Misiones diarias</h3>
            <p className="text-[11px] text-ink-dim">
              {done}/{quests.length} completadas · +{totalXp}/{totalPossible} XP
            </p>
          </div>
        </div>
        <div className="rounded-full border border-xp/30 bg-xp/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
          Hoy
        </div>
      </div>

      <div className="space-y-2">
        {quests.map((q, i) => (
          <motion.div
            key={q.code}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={
              "rounded-xl border p-3 transition " +
              (q.done
                ? "border-success/30 bg-success/5"
                : "border-white/5 bg-white/[0.02]")
            }
          >
            <div className="mb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-lg">{q.emoji}</span>
                <span className={"font-medium " + (q.done ? "line-through text-ink-dim" : "")}>
                  {q.label}
                </span>
              </div>
              <div className="flex items-center gap-1 rounded bg-xp/10 px-2 py-0.5 text-[10px] text-amber-300">
                <Sparkles className="h-3 w-3" /> +{q.xp}
              </div>
            </div>
            <ProgressBar
              value={Math.min(q.progress, q.target)}
              max={q.target}
              color={q.done ? "#10B981" : "#F59E0B"}
              glow={q.done}
              height={5}
            />
            <div className="mt-1 text-[10px] text-ink-dim">
              {q.progress}/{q.target}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Target } from "lucide-react";
import { financeGoals as demo } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { listGoals } from "@/services/finance";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { fmtCurrency, pct } from "@/lib/utils";
import type { FinanceGoal } from "@/types";

export function GoalsRail() {
  const { profile, isDemo, dataVersion } = useUser();
  const [goals, setGoals] = useState<FinanceGoal[]>(isDemo ? demo : []);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listGoals(profile.id);
    setGoals(data);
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

  if (goals.length === 0) {
    return (
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Objetivos activos</h3>
          <Link href="/finance" className="text-xs text-brand hover:underline">+ Crear</Link>
        </div>
        <EmptyState
          icon={Target}
          title="Sin objetivos aún"
          description="PC, coche, viaje... pon una meta y míralo crecer."
          color="#F59E0B"
          compact
        />
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Objetivos activos</h3>
        <Link href="/finance" className="text-xs text-brand hover:underline">+ Crear</Link>
      </div>
      <div className="space-y-3">
        {goals.slice(0, 4).map((g, i) => {
          const p = pct(g.saved, g.target);
          return (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-white/5 bg-white/[0.02] p-3"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-base">{g.emoji}</span>
                  <span className="font-medium">{g.name}</span>
                </div>
                <span className="text-[11px] tabular-nums text-ink-dim">
                  {fmtCurrency(g.saved)} / {fmtCurrency(g.target)}
                </span>
              </div>
              <ProgressBar value={p} color="#F59E0B" glow={p > 80} height={6} />
              <div className="mt-1.5 text-[10px] text-ink-dim">{p.toFixed(0)}% completado · {fmtCurrency(g.monthly)}/mes</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

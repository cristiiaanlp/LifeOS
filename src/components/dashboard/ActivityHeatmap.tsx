"use client";

import { useCallback, useEffect, useState } from "react";
import { Heatmap } from "@/components/ui/Heatmap";
import { monthlyHeatmap as demoCells } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { getActivityHeatmap } from "@/services/aggregates";

type Cell = { date: string; level: 0 | 1 | 2 | 3 | 4 };

export function ActivityHeatmap() {
  const { profile, isDemo, dataVersion } = useUser();
  const [cells, setCells] = useState<Cell[]>(isDemo ? (demoCells as Cell[]) : []);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await getActivityHeatmap(profile.id);
    setCells(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  const active = cells.filter((c) => c.level > 0).length;

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Actividad · últimos 3 meses</h3>
          <p className="text-[11px] text-ink-dim">
            {loading ? "Cargando..." : `${active}/${cells.length} días con XP ganado`}
          </p>
        </div>
      </div>
      {loading ? (
        <div className="h-32 animate-pulse rounded-xl bg-white/[0.03]" />
      ) : (
        <Heatmap cells={cells as any} cols={12} rows={7} />
      )}
    </div>
  );
}

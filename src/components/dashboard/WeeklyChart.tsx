"use client";

import { useCallback, useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { weeklyXp as demoWeekly } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { getWeeklyXp } from "@/services/aggregates";
import { TrendingUp } from "lucide-react";

export function WeeklyChart() {
  const { profile, isDemo, dataVersion } = useUser();
  const [data, setData] = useState<{ day: string; xp: number }[]>(isDemo ? demoWeekly : []);
  const [loading, setLoading] = useState(!isDemo);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const d = await getWeeklyXp(profile.id);
    setData(d);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  const total = data.reduce((a, b) => a + b.xp, 0);
  const todayXp = data.length > 0 ? data[data.length - 1].xp : 0;
  const yesterdayXp = data.length > 1 ? data[data.length - 2].xp : 0;
  const delta = yesterdayXp > 0 ? Math.round(((todayXp - yesterdayXp) / yesterdayXp) * 100) : 0;

  return (
    <div className="card p-5">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <div className="text-xs text-ink-dim">XP esta semana</div>
          <div className="text-2xl font-bold tabular-nums">{total.toLocaleString("es-ES")}</div>
        </div>
        {total === 0 ? (
          <div className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] text-ink-dim">
            Empieza a ganar XP
          </div>
        ) : (
          <div
            className={
              "flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] " +
              (delta >= 0 ? "bg-success/15 text-emerald-300" : "bg-danger/15 text-red-300")
            }
          >
            <TrendingUp className="h-3 w-3" />
            {delta >= 0 ? "+" : ""}{delta}%
          </div>
        )}
      </div>
      <div className="h-44">
        {loading ? (
          <div className="h-full animate-pulse rounded-xl bg-white/[0.03]" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={11} width={28} />
              <Tooltip
                cursor={{ stroke: "rgba(255,255,255,0.1)" }}
                contentStyle={{
                  background: "rgba(17,24,39,0.95)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 10,
                  fontSize: 12,
                  color: "#F9FAFB",
                }}
                labelStyle={{ color: "#9CA3AF" }}
                formatter={(v: number) => [`${v} XP`, "ganado"]}
              />
              <Area
                type="monotone"
                dataKey="xp"
                stroke="#F59E0B"
                strokeWidth={2}
                fill="url(#xpGrad)"
                activeDot={{ r: 4, fill: "#F59E0B", stroke: "#0B0F17", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

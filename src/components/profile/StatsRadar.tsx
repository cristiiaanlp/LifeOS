"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";
import type { Stat } from "@/types";

export function StatsRadar({ stats }: { stats: Stat[] }) {
  const data = stats.map((s) => ({ attr: s.label, value: s.value, full: 100 }));

  return (
    <div className="relative h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} margin={{ top: 12, right: 12, bottom: 12, left: 12 }}>
          <PolarGrid stroke="rgba(255,255,255,0.08)" />
          <PolarAngleAxis dataKey="attr" stroke="#D1D5DB" fontSize={11} />
          <Radar
            dataKey="value"
            stroke="#A855F7"
            strokeWidth={2}
            fill="#A855F7"
            fillOpacity={0.3}
            isAnimationActive
            animationDuration={900}
          />
          <Radar
            dataKey="full"
            stroke="rgba(255,255,255,0.06)"
            fill="transparent"
            isAnimationActive={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";

export function StatRing({
  value,
  max = 100,
  size = 80,
  stroke = 8,
  color = "#3B82F6",
  label,
  sub,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  sub?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} fill="none" />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            initial={{ strokeDasharray: `0 ${c}` }}
            animate={{ strokeDasharray: `${c * pct} ${c}` }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="text-xl font-bold tabular-nums">{value}</div>
            {sub && <div className="text-[10px] uppercase tracking-wider text-ink-dim">{sub}</div>}
          </div>
        </div>
      </div>
      {label && <div className="text-xs font-medium text-ink-muted">{label}</div>}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";

const COLORS = [
  "rgba(255,255,255,0.04)",
  "rgba(59,130,246,0.25)",
  "rgba(59,130,246,0.45)",
  "rgba(59,130,246,0.7)",
  "rgba(59,130,246,1)",
];

export function Heatmap({
  cells,
  cols = 12,
  rows = 7,
}: {
  cells: { date: string; level: 0 | 1 | 2 | 3 | 4 }[];
  cols?: number;
  rows?: number;
}) {
  const grid: { date: string; level: number }[][] = [];
  for (let c = 0; c < cols; c++) {
    grid.push(cells.slice(c * rows, c * rows + rows));
  }

  return (
    <div className="overflow-x-auto">
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {grid.map((col, ci) => (
          <div key={ci} className="grid gap-1" style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
            {col.map((cell, ri) => (
              <motion.div
                key={cell.date + ri}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (ci * rows + ri) * 0.004, duration: 0.25 }}
                className="aspect-square rounded-[3px] ring-1 ring-white/[0.04]"
                style={{
                  background: COLORS[cell.level],
                  boxShadow: cell.level === 4 ? "0 0 8px rgba(59,130,246,0.6)" : undefined,
                }}
                title={`${cell.date} · nivel ${cell.level}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] text-ink-dim">
        <span>Menos</span>
        {COLORS.map((c, i) => (
          <span key={i} className="h-2.5 w-2.5 rounded-[3px]" style={{ background: c }} />
        ))}
        <span>Más</span>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  max = 100,
  color = "#3B82F6",
  glow = false,
  height = 8,
  className,
  shimmer = false,
}: {
  value: number;
  max?: number;
  color?: string;
  glow?: boolean;
  height?: number;
  className?: string;
  shimmer?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-full bg-white/[0.05] ring-1 ring-white/5", className)}
      style={{ height }}
    >
      <motion.div
        className="relative h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: `linear-gradient(90deg, ${color}, ${color}cc)`,
          boxShadow: glow ? `0 0 18px ${color}80` : undefined,
        }}
      >
        {shimmer && (
          <div
            className="absolute inset-0 animate-shimmer"
            style={{
              backgroundImage:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)",
              backgroundSize: "200% 100%",
              mixBlendMode: "overlay",
            }}
          />
        )}
      </motion.div>
    </div>
  );
}

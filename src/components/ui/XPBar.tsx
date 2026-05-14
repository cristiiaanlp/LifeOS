"use client";

import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import { ProgressBar } from "./ProgressBar";
import { fmtNumber } from "@/lib/utils";

export function XPBar({
  level,
  into,
  need,
  showNext = true,
  compact = false,
}: {
  level: number;
  into: number;
  need: number;
  showNext?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="grid h-6 w-6 place-items-center rounded-md bg-xp/15 ring-1 ring-xp/30">
            <Zap className="h-3.5 w-3.5 text-xp" />
          </div>
          <span className="font-semibold text-ink">Nivel {level}</span>
          {!compact && <span className="text-ink-dim">· {fmtNumber(into)} / {fmtNumber(need)} XP</span>}
        </div>
        {showNext && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-ink-dim"
          >
            Próximo: <span className="text-gradient-xp font-semibold">Nivel {level + 1}</span>
          </motion.span>
        )}
      </div>
      <ProgressBar value={into} max={need} color="#F59E0B" glow shimmer height={10} />
    </div>
  );
}

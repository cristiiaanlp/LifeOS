"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";

export function LevelUpToast({
  show,
  level,
  onClose,
}: {
  show: boolean;
  level: number;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 220, damping: 20 }}
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2"
          onAnimationComplete={() => setTimeout(onClose, 2200)}
        >
          <div className="relative overflow-hidden rounded-2xl border border-xp/40 bg-gradient-to-br from-amber-500/20 via-amber-400/5 to-transparent px-5 py-3 shadow-glow-xp glass-strong">
            <div className="absolute -inset-x-20 -top-10 h-24 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" style={{ backgroundSize: "200% 100%" }} />
            <div className="relative flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.6, repeat: 2 }}
                className="grid h-10 w-10 place-items-center rounded-xl bg-xp/20 ring-1 ring-xp/40"
              >
                <Zap className="h-5 w-5 text-xp" />
              </motion.div>
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-xp">
                  <Sparkles className="h-3.5 w-3.5" /> Level up
                </div>
                <div className="text-base font-bold">¡Has alcanzado el nivel {level}!</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

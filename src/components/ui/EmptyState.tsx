"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  onCta,
  color = "#3B82F6",
  className,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
  color?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.015] text-center",
        compact ? "px-4 py-6" : "px-6 py-10",
        className
      )}
    >
      <div
        className="grid h-12 w-12 place-items-center rounded-2xl ring-1 ring-white/5"
        style={{ background: `${color}1f` }}
      >
        <Icon className="h-5 w-5" style={{ color }} />
      </div>
      <h4 className={cn("mt-3 font-semibold", compact ? "text-sm" : "text-base")}>{title}</h4>
      {description && (
        <p className={cn("mt-1 max-w-xs text-ink-dim", compact ? "text-[11px]" : "text-xs")}>
          {description}
        </p>
      )}
      {ctaLabel && (
        <button
          onClick={onCta}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-brand/40 hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" /> {ctaLabel}
        </button>
      )}
    </motion.div>
  );
}

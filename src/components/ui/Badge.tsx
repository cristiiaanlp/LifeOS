import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const tones = {
  brand: "bg-brand/15 text-blue-300 border-brand/30",
  xp: "bg-xp/15 text-amber-300 border-xp/30",
  success: "bg-success/15 text-emerald-300 border-success/30",
  danger: "bg-danger/15 text-red-300 border-danger/30",
  violet: "bg-violet/15 text-violet-300 border-violet/30",
  neutral: "bg-white/[0.04] text-ink-muted border-white/10",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
  icon,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", tones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

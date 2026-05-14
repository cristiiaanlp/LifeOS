import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function StatPill({
  icon,
  label,
  value,
  trend,
  color = "#3B82F6",
  className,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  trend?: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <div className={cn("card card-hover p-4 flex items-center gap-3", className)}>
      <div
        className="grid h-11 w-11 place-items-center rounded-xl ring-1 ring-white/5"
        style={{ background: `${color}1f` }}
      >
        <div style={{ color }}>{icon}</div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-wider text-ink-dim">{label}</div>
        <div className="flex items-baseline gap-2">
          <div className="text-xl font-bold tabular-nums">{value}</div>
          {trend && <div className="text-xs text-success">{trend}</div>}
        </div>
      </div>
    </div>
  );
}

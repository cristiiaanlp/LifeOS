"use client";

import Link from "next/link";
import { Flame, Sparkles } from "lucide-react";
import { useUser } from "@/contexts/UserProvider";
import { NotificationsPopover } from "./NotificationsPopover";

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { profile: user } = useUser();
  return (
    <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-white/5 bg-bg/70 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          {subtitle && <p className="truncate text-xs text-ink-dim">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-xp/30 bg-xp/10 px-2.5 py-1.5 text-xs">
            <Flame className="h-4 w-4 text-xp" />
            <span className="font-semibold tabular-nums">{user.streak}</span>
          </div>

          <NotificationsPopover />

          <Link
            href="/profile"
            className="hidden h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-ink-muted hover:text-ink sm:flex"
          >
            <Sparkles className="h-4 w-4 text-xp" />
            Nivel {user.level}
          </Link>
        </div>
      </div>
    </div>
  );
}

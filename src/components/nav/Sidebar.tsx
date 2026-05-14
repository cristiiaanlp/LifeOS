"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Crown, LogOut, Shield, Sparkles, Zap } from "lucide-react";
import { NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserProvider";
import { XPBar } from "@/components/ui/XPBar";

export function Sidebar() {
  const pathname = usePathname();
  const { profile, isDemo, signOut } = useUser();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-bg/60 px-4 py-5 backdrop-blur md:flex">
      <Link href="/" className="mb-7 flex items-center gap-2 px-2">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand via-violet to-magenta shadow-glow">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-bold tracking-tight">LifeOS</span>
        {isDemo && (
          <span className="ml-auto rounded-md bg-xp/15 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-amber-300">
            demo
          </span>
        )}
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                active ? "text-ink" : "text-ink-muted hover:text-ink hover:bg-white/[0.03]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 -z-10 rounded-xl border border-brand/30 bg-brand/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon className={cn("h-4 w-4", active && "text-brand")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-white/5 bg-white/[0.02] p-3">
        <div className="mb-2 flex items-center gap-2">
          <div className="relative">
            <div
              className={cn(
                "grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand via-violet to-magenta text-sm font-bold shadow-glow-magenta",
                profile.isPro && "ring-1 ring-xp/60"
              )}
            >
              {(profile.name?.[0] ?? "?").toUpperCase()}
            </div>
            {profile.isPro && (
              <span className="absolute -top-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center rounded-full border border-bg bg-xp text-bg" title="Pro">
                <Crown className="h-2 w-2" />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <div className="truncate text-sm font-semibold">{profile.name}</div>
              {profile.isPro && (
                <Crown className="h-3 w-3 shrink-0 text-xp" />
              )}
            </div>
            <div className="truncate text-[11px] text-ink-dim">{profile.title}</div>
          </div>
          <button
            onClick={signOut}
            title="Cerrar sesión"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/5 bg-white/[0.02] text-ink-dim transition hover:border-danger/30 hover:bg-danger/10 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
        <XPBar
          level={profile.level}
          into={profile.xpIntoLevel}
          need={profile.xpForNextLevel}
          showNext={false}
          compact
        />

        {(profile.streakShields > 0 ||
          (profile.xpBoostUntil && new Date(profile.xpBoostUntil) > new Date())) && (
          <div className="mt-2 flex items-center gap-1.5">
            {profile.streakShields > 0 && (
              <div
                className="flex items-center gap-1 rounded-md border border-cyan/30 bg-cyan/10 px-1.5 py-0.5 text-[10px] text-cyan"
                title={`${profile.streakShields} escudo(s) de racha`}
              >
                <Shield className="h-3 w-3" />
                <span className="tabular-nums">×{profile.streakShields}</span>
              </div>
            )}
            {profile.xpBoostUntil && new Date(profile.xpBoostUntil) > new Date() && (
              <div
                className="flex items-center gap-1 rounded-md border border-xp/40 bg-xp/15 px-1.5 py-0.5 text-[10px] text-xp animate-pulse-glow"
                title="XP boost activo (×2)"
              >
                <Zap className="h-3 w-3" />
                <span>×2 XP</span>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

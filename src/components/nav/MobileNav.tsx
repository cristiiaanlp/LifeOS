"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";

// 6 items visibles en móvil — los que más se usan a diario.
const MOBILE_PATHS = ["/dashboard", "/habits", "/planner", "/study", "/fitness", "/profile"];
const MOBILE_ITEMS = MOBILE_PATHS.map((p) => NAV.find((n) => n.href === p)!).filter(Boolean);

export function MobileNav() {
  const pathname = usePathname();
  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-40">
      <div className="glass-strong flex items-center justify-around rounded-2xl px-1.5 py-1.5 shadow-card">
        {MOBILE_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[9px]",
                active ? "text-ink" : "text-ink-dim"
              )}
            >
              {active && (
                <motion.span
                  layoutId="mob-active"
                  className="absolute inset-1 -z-10 rounded-lg border border-brand/30 bg-brand/10"
                />
              )}
              <item.icon className={cn("h-5 w-5", active && "text-brand")} />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

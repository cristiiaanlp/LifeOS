"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, Sparkles, Trophy, X, XCircle, Zap } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "error" | "info" | "levelUp" | "achievement";

interface ToastItem {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
  level?: number;
}

interface ToastApi {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  levelUp: (level: number) => void;
  achievement: (name: string, description?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const remove = useCallback((id: string) => {
    setItems((cur) => cur.filter((t) => t.id !== id));
    const to = timeouts.current.get(id);
    if (to) {
      clearTimeout(to);
      timeouts.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (kind: ToastKind, title: string, description?: string, level?: number) => {
      const id = crypto.randomUUID();
      setItems((cur) => [...cur, { id, kind, title, description, level }]);
      const duration = kind === "levelUp" ? 4500 : 3200;
      const to = setTimeout(() => remove(id), duration);
      timeouts.current.set(id, to);
    },
    [remove]
  );

  const api: ToastApi = {
    success: (t, d) => push("success", t, d),
    error: (t, d) => push("error", t, d),
    info: (t, d) => push("info", t, d),
    levelUp: (level) => push("levelUp", `¡Nivel ${level}!`, "Has subido de nivel", level),
    achievement: (name, description) => push("achievement", `🏆 ${name}`, description ?? "Logro desbloqueado"),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastRack items={items} onClose={remove} />
    </ToastContext.Provider>
  );
}

function ToastRack({ items, onClose }: { items: ToastItem[]; onClose: (id: string) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-6 md:right-6 md:left-auto md:items-end">
      <AnimatePresence initial={false}>
        {items.map((t) => (
          <ToastCard key={t.id} item={t} onClose={() => onClose(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  if (item.kind === "levelUp") return <LevelUpCard level={item.level ?? 1} onClose={onClose} />;

  const styles: Record<Exclude<ToastKind, "levelUp">, { border: string; bg: string; icon: React.ReactNode }> = {
    success:     { border: "border-success/40", bg: "bg-success/10", icon: <CheckCircle2 className="h-4 w-4 text-emerald-300" /> },
    error:       { border: "border-danger/40",  bg: "bg-danger/10",  icon: <XCircle className="h-4 w-4 text-red-300" /> },
    info:        { border: "border-brand/40",   bg: "bg-brand/10",   icon: <Info className="h-4 w-4 text-blue-300" /> },
    achievement: { border: "border-xp/40",      bg: "bg-xp/10",      icon: <Trophy className="h-4 w-4 text-xp" /> },
  };
  const style = styles[item.kind as Exclude<ToastKind, "levelUp">];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-3.5 py-2.5 shadow-card glass-strong",
        style.border,
        style.bg
      )}
    >
      <div className="mt-0.5 shrink-0">{style.icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{item.title}</div>
        {item.description && <div className="mt-0.5 text-xs text-ink-dim">{item.description}</div>}
      </div>
      <button
        onClick={onClose}
        className="shrink-0 rounded-md p-1 text-ink-dim transition hover:bg-white/[0.05] hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

function LevelUpCard({ level, onClose }: { level: number; onClose: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.92 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border border-xp/40 px-4 py-3 shadow-glow-xp glass-strong"
      style={{ background: "linear-gradient(120deg, rgba(245,158,11,0.18), rgba(255,46,159,0.12), transparent)" }}
    >
      <div
        className="pointer-events-none absolute -inset-x-20 -top-10 h-32 animate-shimmer"
        style={{
          backgroundImage: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
          backgroundSize: "200% 100%",
        }}
      />
      <div className="relative flex items-center gap-3">
        <motion.div
          animate={{ rotate: [0, -12, 12, 0] }}
          transition={{ duration: 0.6, repeat: 2 }}
          className="grid h-11 w-11 place-items-center rounded-xl bg-xp/20 ring-1 ring-xp/40"
        >
          <Zap className="h-5 w-5 text-xp" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-xp">
            <Sparkles className="h-3 w-3" /> Level Up
          </div>
          <div className="text-lg font-bold">¡Has alcanzado el nivel {level}!</div>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 rounded-md p-1 text-ink-dim transition hover:bg-white/[0.05] hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}

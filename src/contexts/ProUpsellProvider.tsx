"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Crown, FlaskConical, Sparkles, X, Zap } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { PRO_PRICE_EUR } from "@/lib/entitlements";
import { useUser } from "./UserProvider";
import { useToast } from "./ToastProvider";

type Reason =
  | "habit_limit"
  | "goal_limit"
  | "coach_limit"
  | "xp_boost"
  | "themes"
  | "export"
  | "manual";

interface UpsellApi {
  open: (reason: Reason) => void;
}

const Ctx = createContext<UpsellApi | null>(null);

const REASON_COPY: Record<Reason, { title: string; subtitle: string }> = {
  habit_limit: {
    title: "Has llegado al límite de 5 hábitos",
    subtitle: "Con Pro puedes crear hábitos ilimitados.",
  },
  goal_limit: {
    title: "Solo puedes tener 1 objetivo en Free",
    subtitle: "Pro desbloquea objetivos ilimitados con seguimiento detallado.",
  },
  coach_limit: {
    title: "Has agotado tus 5 consultas al Coach hoy",
    subtitle: "Pro te da 60 consultas/hora con Claude Sonnet 4.6.",
  },
  xp_boost: {
    title: "XP Boost es una habilidad Pro",
    subtitle: "Multiplica ×2 todo el XP durante 24h.",
  },
  themes: {
    title: "Temas premium",
    subtitle: "Desbloquea paletas exclusivas con Pro.",
  },
  export: {
    title: "Exportar tus datos",
    subtitle: "Pro te permite descargar tu progreso en CSV cuando quieras.",
  },
  manual: {
    title: "Hazte LifeOS Pro",
    subtitle: "Sube de nivel más rápido. Sin límites. Soporte directo.",
  },
};

export function ProUpsellProvider({ children }: { children: ReactNode }) {
  const [reason, setReason] = useState<Reason | null>(null);
  const [loading, setLoading] = useState(false);
  const [stripeReady, setStripeReady] = useState<boolean | null>(null);
  const [confirmDemo, setConfirmDemo] = useState(false);
  const { profile, isDemo, refresh } = useUser();
  const toast = useToast();

  useEffect(() => {
    fetch("/api/checkout/status")
      .then((r) => r.json())
      .then((d) => setStripeReady(!!d.stripeReady))
      .catch(() => setStripeReady(false));
  }, []);

  const open = useCallback((r: Reason) => {
    setReason(r);
    setConfirmDemo(false);
  }, []);

  async function startCheckout() {
    // Si Stripe no está configurado y aún no ha confirmado, pedimos confirmación
    if (stripeReady === false && !confirmDemo) {
      setConfirmDemo(true);
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/checkout/pro", { method: "POST" });
      const data = await r.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.demo) {
        toast.success("⚡ Pro activado · modo demo", "30 días concedidos sin pago real");
        await refresh();
        setReason(null);
        return;
      }
      toast.error("No se pudo iniciar el pago", data.error ?? "Intenta más tarde");
    } catch {
      toast.error("Error de red");
    } finally {
      setLoading(false);
    }
  }

  const copy = reason ? REASON_COPY[reason] : null;

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {reason && copy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] grid place-items-center p-4"
          >
            <div onClick={() => setReason(null)} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-xp/30 bg-bg-elevated shadow-glow-xp"
            >
              <div className="pointer-events-none absolute -inset-x-20 -top-20 h-60 bg-xp/20 blur-3xl" />
              <div className="pointer-events-none absolute -inset-x-20 -bottom-20 h-60 bg-magenta/20 blur-3xl" />
              <button
                onClick={() => setReason(null)}
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg text-ink-dim hover:bg-white/[0.05] hover:text-ink"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative px-6 pb-6 pt-7">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-xp/40 bg-xp/15 px-2.5 py-1 text-[11px] uppercase tracking-wider text-xp">
                    <Crown className="h-3 w-3" /> LifeOS Pro
                  </span>
                  {stripeReady === false && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
                      <FlaskConical className="h-3 w-3" /> Modo demo
                    </span>
                  )}
                </div>
                <h2 className="text-2xl font-bold tracking-tight">{copy.title}</h2>
                <p className="mt-1 text-sm text-ink-muted">{copy.subtitle}</p>

                {stripeReady === false && (
                  <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-[11px] text-amber-200">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <FlaskConical className="h-3.5 w-3.5" /> Sin Stripe configurado
                    </div>
                    <p className="mt-0.5 text-amber-100/70">
                      No se cobra nada real. Al pulsar activarás Pro <strong>30 días gratis</strong> para probar la app.
                      Para cobrar en serio, configura <code className="rounded bg-black/30 px-1 py-0.5">STRIPE_*</code> en{" "}
                      <code className="rounded bg-black/30 px-1 py-0.5">.env.local</code>.
                    </p>
                  </div>
                )}

                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold tabular-nums text-gradient-xp">
                      {PRO_PRICE_EUR.toFixed(2).replace(".", ",")}€
                    </span>
                    <span className="text-sm text-ink-muted">/ mes</span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-dim">Cancela cuando quieras · IVA incluido</p>

                  <ul className="mt-4 space-y-1.5 text-sm">
                    {[
                      "Hábitos y objetivos ilimitados",
                      "Coach IA × 60 consultas/h (Claude Sonnet 4.6)",
                      "XP Boost activable + 5 escudos de racha",
                      "Insights avanzados y predicciones",
                      "Temas premium · Iconos exclusivos",
                      "Export de datos en CSV",
                      "Soporte prioritario",
                      "Logros exclusivos Pro",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2 text-ink">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    onClick={() => setReason(null)}
                    className="text-xs text-ink-dim hover:text-ink"
                  >
                    Quizás más tarde
                  </button>
                  <Button onClick={startCheckout} loading={loading} disabled={isDemo} className="sm:min-w-[200px]">
                    <Sparkles className="h-4 w-4" />
                    {isDemo
                      ? "Sin Supabase"
                      : profile.isPro
                      ? "Renovar"
                      : stripeReady === false
                      ? (confirmDemo ? "Sí, activar 30 días" : "Activar Pro demo")
                      : `Pagar ${PRO_PRICE_EUR.toFixed(2).replace(".", ",")}€/mes`}
                  </Button>
                </div>
                {stripeReady !== false && !isDemo && (
                  <p className="mt-2 text-center text-[10px] text-ink-dim">
                    <Zap className="mr-1 inline h-3 w-3 text-xp" />
                    Garantía de 7 días: si no te ayuda a mejorar, devolvemos el dinero.
                  </p>
                )}
                {stripeReady === false && confirmDemo && (
                  <p className="mt-2 text-center text-[10px] text-amber-300">
                    Click otra vez para confirmar — no es un pago real.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

export function useProUpsell() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProUpsell debe usarse dentro de <ProUpsellProvider>");
  return ctx;
}

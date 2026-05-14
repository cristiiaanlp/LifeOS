"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Crown, FlaskConical, Sparkles, X, Zap } from "lucide-react";
import { TopBar } from "@/components/nav/TopBar";
import { Button } from "@/components/ui/Button";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { useEntitlements } from "@/hooks/useEntitlements";
import { PRO_PRICE_EUR } from "@/lib/entitlements";
import { fireConfetti } from "@/lib/confetti";

const FEATURES: { label: string; free: string | boolean; pro: string | boolean; highlight?: boolean }[] = [
  { label: "Hábitos activos",          free: "Hasta 5",   pro: "Ilimitados", highlight: true },
  { label: "Objetivos financieros",    free: "1 activo",  pro: "Ilimitados", highlight: true },
  { label: "Coach IA (Claude)",        free: "5 mensajes/h", pro: "60 mensajes/h" },
  { label: "Escudos de racha máx.",    free: "1",         pro: "5" },
  { label: "XP Boost (×2 24h)",        free: false,       pro: true, highlight: true },
  { label: "Temas premium",            free: false,       pro: true },
  { label: "Iconos exclusivos",        free: false,       pro: true },
  { label: "Insights avanzados + predicciones", free: false, pro: true, highlight: true },
  { label: "Export CSV de tus datos",  free: false,       pro: true },
  { label: "Logros exclusivos Pro",    free: false,       pro: true },
  { label: "Soporte prioritario",      free: false,       pro: true },
  { label: "Sin anuncios",             free: true,        pro: true },
];

function Cell({ v }: { v: string | boolean }) {
  if (typeof v === "boolean") {
    return v ? (
      <Check className="mx-auto h-4 w-4 text-success" />
    ) : (
      <X className="mx-auto h-4 w-4 text-ink-dim" />
    );
  }
  return <span className="text-ink">{v}</span>;
}

export default function PricingPage() {
  const { isDemo, refresh } = useUser();
  const { isPro, proUntil } = useEntitlements();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [stripeReady, setStripeReady] = useState<boolean | null>(null);
  const [confirmDemo, setConfirmDemo] = useState(false);

  useEffect(() => {
    fetch("/api/checkout/status")
      .then((r) => r.json())
      .then((d) => setStripeReady(!!d.stripeReady))
      .catch(() => setStripeReady(false));
  }, []);

  async function startCheckout() {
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
        fireConfetti({ count: 130, origin: "center" });
        await refresh();
        return;
      }
      toast.error("No se pudo iniciar el pago", data.error ?? "Intenta más tarde");
    } catch {
      toast.error("Error de red");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar title="Pricing" subtitle="Sube de nivel también en LifeOS" />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand/15 via-magenta/15 to-xp/10 p-8 text-center">
        <div className="pointer-events-none absolute -inset-x-20 -top-20 h-60 bg-brand/25 blur-3xl" />
        <div className="pointer-events-none absolute -inset-x-20 -bottom-20 h-60 bg-magenta/25 blur-3xl" />
        <div className="relative">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-xp/40 bg-xp/15 px-3 py-1 text-[11px] uppercase tracking-wider text-xp">
            <Crown className="h-3 w-3" /> LifeOS Pro
          </div>
          <h1 className="heading-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Tu vida sin límites
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-ink-muted">
            Una suscripción que cuesta menos que un café al mes y desbloquea todo el sistema RPG real.
          </p>

          <div className="mx-auto mt-6 inline-flex items-baseline gap-1">
            <span className="text-6xl font-extrabold tabular-nums text-gradient-xp">
              {PRO_PRICE_EUR.toFixed(2).replace(".", ",")}€
            </span>
            <span className="text-base text-ink-muted">/ mes</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-dim">IVA incluido · Cancela cuando quieras</p>

          {isPro ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 px-4 py-2 text-sm text-emerald-300">
              <Check className="h-4 w-4" />
              Eres Pro {proUntil ? `· hasta ${new Date(proUntil).toLocaleDateString("es-ES")}` : ""}
            </div>
          ) : (
            <>
              {stripeReady === false && (
                <div className="mx-auto mt-5 max-w-md rounded-xl border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-left text-[11px] text-amber-200">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <FlaskConical className="h-3.5 w-3.5" /> Modo demo · Stripe no configurado
                  </div>
                  <p className="mt-0.5 text-amber-100/70">
                    El botón activa Pro 30 días gratis sin cobrar nada real.
                    Para cobrar de verdad: configura <code className="rounded bg-black/30 px-1 py-0.5">STRIPE_SECRET_KEY</code>,{" "}
                    <code className="rounded bg-black/30 px-1 py-0.5">STRIPE_PRICE_ID</code> y{" "}
                    <code className="rounded bg-black/30 px-1 py-0.5">STRIPE_WEBHOOK_SECRET</code> en{" "}
                    <code className="rounded bg-black/30 px-1 py-0.5">.env.local</code>.
                  </p>
                </div>
              )}
              <Button onClick={startCheckout} loading={loading} disabled={isDemo} className="mt-6 text-base">
                <Sparkles className="h-4 w-4" />
                {isDemo
                  ? "Sin Supabase"
                  : stripeReady === false
                  ? (confirmDemo ? "Sí, activar 30 días gratis" : "Activar Pro demo")
                  : `Pagar ${PRO_PRICE_EUR.toFixed(2).replace(".", ",")}€ / mes`}
              </Button>
              {stripeReady === false && confirmDemo && (
                <p className="mt-2 text-[11px] text-amber-300">
                  Click otra vez para confirmar — no se cobra nada real.
                </p>
              )}
            </>
          )}
          <p className="mt-2 text-[10px] text-ink-dim">
            <Zap className="mr-1 inline h-3 w-3 text-xp" />
            Garantía de 7 días · Te devolvemos el dinero si no te ayuda
          </p>
        </div>
      </section>

      {/* Comparativa */}
      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-ink-muted">Comparativa</h2>
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02] text-left">
                <th className="px-5 py-3 font-semibold text-ink-muted">Funcionalidad</th>
                <th className="px-5 py-3 text-center font-semibold text-ink-muted">Free</th>
                <th className="px-5 py-3 text-center font-semibold text-xp">
                  <span className="inline-flex items-center gap-1">
                    <Crown className="h-3.5 w-3.5" /> Pro
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((f, i) => (
                <motion.tr
                  key={f.label}
                  initial={{ opacity: 0, y: 4 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.02 }}
                  className={
                    "border-b border-white/5 last:border-0 " +
                    (f.highlight ? "bg-xp/[0.04]" : "")
                  }
                >
                  <td className="px-5 py-2.5">{f.label}</td>
                  <td className="px-5 py-2.5 text-center text-ink-dim"><Cell v={f.free} /></td>
                  <td className="px-5 py-2.5 text-center"><Cell v={f.pro} /></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          { q: "¿Puedo cancelar cuando quiera?", a: "Sí. Desde tu Stripe Customer Portal o pidiéndolo por email. No hay permanencia." },
          { q: "¿Qué pasa con mis datos si cancelo?", a: "Se conservan. Vuelves al plan Free, conservas todo lo creado (aunque los hábitos por encima de 5 quedan inactivos)." },
          { q: "¿Hay versión anual?", a: "Próximamente, con descuento. Por ahora: mensual." },
          { q: "¿Funciona en móvil?", a: "Sí, LifeOS es mobile-first. También funciona como PWA instalable." },
        ].map((f) => (
          <div key={f.q} className="card p-4">
            <div className="text-sm font-semibold">{f.q}</div>
            <p className="mt-1 text-xs text-ink-muted">{f.a}</p>
          </div>
        ))}
      </section>
    </>
  );
}

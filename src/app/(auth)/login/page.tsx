"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase/client";
import { ArrowRight, Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resending, setResending] = useState(false);

  function friendlyError(msg: string): string {
    const m = msg.toLowerCase();
    if (m.includes("invalid login credentials")) return "Email o contraseña incorrectos.";
    if (m.includes("email not confirmed")) return "Aún no has confirmado tu email. Revisa tu bandeja (también spam).";
    if (m.includes("rate limit")) return "Demasiados intentos. Espera un minuto.";
    if (m.includes("network")) return "Sin conexión. Comprueba tu red.";
    return msg;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setNeedsConfirm(false);
    setLoading(true);

    const sb = getSupabaseBrowser();
    if (sb) {
      const { error } = await sb.auth.signInWithPassword({ email, password: pwd });
      if (error) {
        const friendly = friendlyError(error.message);
        setErr(friendly);
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setNeedsConfirm(true);
        }
        setLoading(false);
        return;
      }
    } else {
      await new Promise((r) => setTimeout(r, 500));
    }
    router.push("/dashboard");
    router.refresh();
  }

  async function resendConfirmation() {
    if (!email) {
      setErr("Introduce tu email arriba para reenviar la confirmación.");
      return;
    }
    setResending(true);
    const sb = getSupabaseBrowser();
    if (sb) {
      const { error } = await sb.auth.resend({ type: "signup", email });
      if (error) setErr(error.message);
      else setErr(null);
      setResending(false);
      alert("Si la cuenta existe y aún no está confirmada, te hemos reenviado el email.");
    } else {
      setResending(false);
    }
  }

  return (
    <div className="card p-7">
      <h1 className="text-2xl font-bold">Bienvenido de vuelta</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Continúa subiendo de nivel. {isSupabaseConfigured() ? "" : <span className="text-xp">(modo demo)</span>}
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="tu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type={showPwd ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Contraseña"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink"
            aria-label={showPwd ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {err && (
          <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-2.5 text-xs text-red-300">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{err}</span>
          </div>
        )}

        {needsConfirm && (
          <button
            type="button"
            onClick={resendConfirmation}
            disabled={resending}
            className="w-full rounded-xl border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs text-amber-200 transition hover:bg-amber-400/10 disabled:opacity-50"
          >
            {resending ? "Reenviando..." : "Reenviar email de confirmación"}
          </button>
        )}

        <Button type="submit" loading={loading} className="w-full">
          Entrar <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-4 text-center">
        <Link href="/forgot-password" className="text-xs text-ink-dim hover:text-ink">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <p className="mt-4 text-center text-sm text-ink-muted">
        ¿Aún no tienes cuenta? <Link href="/register" className="text-brand hover:underline">Crear cuenta</Link>
      </p>
    </div>
  );
}

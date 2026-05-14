"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase/client";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const sb = getSupabaseBrowser();
    if (sb) {
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined;
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) {
        setErr(error.message);
        setLoading(false);
        return;
      }
    } else {
      await new Promise((r) => setTimeout(r, 500));
    }
    setSent(true);
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="card p-7">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-success/15 ring-1 ring-success/30">
          <Mail className="h-5 w-5 text-emerald-300" />
        </div>
        <h1 className="mt-3 text-xl font-bold">Email enviado</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Si <span className="font-medium text-ink">{email}</span> está registrado, recibirás un enlace para
          recuperar tu contraseña en unos minutos. Revisa también la carpeta de spam.
        </p>
        <Link href="/login" className="mt-6 inline-flex items-center gap-1 text-sm text-brand hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="card p-7">
      <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Te enviamos un enlace al email. {isSupabaseConfigured() ? "" : <span className="text-xp">(modo demo)</span>}
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="email"
            required
            placeholder="tu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
        </div>

        {err && <p className="text-xs text-red-400">{err}</p>}

        <Button type="submit" loading={loading} className="w-full">
          Enviar enlace
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        <Link href="/login" className="inline-flex items-center gap-1 text-brand hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver
        </Link>
      </p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase/client";
import { Lock, ArrowRight } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (pwd.length < 6) {
      setErr("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (pwd !== pwd2) {
      setErr("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const sb = getSupabaseBrowser();
    if (sb) {
      const { error } = await sb.auth.updateUser({ password: pwd });
      if (error) {
        setErr(error.message);
        setLoading(false);
        return;
      }
    } else {
      await new Promise((r) => setTimeout(r, 500));
    }
    router.push("/dashboard");
  }

  return (
    <div className="card p-7">
      <h1 className="text-2xl font-bold">Nueva contraseña</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Elige una contraseña segura. {isSupabaseConfigured() ? "" : <span className="text-xp">(modo demo)</span>}
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Nueva contraseña"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Repite la contraseña"
            value={pwd2}
            onChange={(e) => setPwd2(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
        </div>

        {err && <p className="text-xs text-red-400">{err}</p>}

        <Button type="submit" loading={loading} className="w-full">
          Guardar y entrar <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        <Link href="/login" className="text-brand hover:underline">Volver a iniciar sesión</Link>
      </p>
    </div>
  );
}

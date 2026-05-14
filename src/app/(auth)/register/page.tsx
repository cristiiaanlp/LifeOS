"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase/client";
import { ArrowRight, Mail, Lock, User, Eye, EyeOff, AlertCircle, MailCheck } from "lucide-react";

/**
 * Fortaleza basada en entropía (bits). Industria-standard.
 *   entropy ≈ length × log2(charset_size)
 * Penalizamos repeticiones, secuencias y contraseñas comunes.
 * La LONGITUD es el factor dominante (lo correcto): "abcdefghij1234567"
 * es mucho más fuerte que "Aa1!" aunque la corta tenga más tipos de char.
 */
const COMMON_PWDS = [
  "password", "passw0rd", "123456", "12345678", "12345", "qwerty",
  "qwerty123", "111111", "abc123", "letmein", "welcome", "monkey",
  "admin", "iloveyou", "1q2w3e4r", "1234567890", "contraseña",
];

function strength(p: string): { score: 0 | 1 | 2 | 3 | 4; label: string; color: string } {
  if (!p) return { score: 0, label: "Muy débil", color: "#EF4444" };

  // Tamaño del alfabeto que usa la contraseña
  let charset = 0;
  if (/[a-z]/.test(p)) charset += 26;
  if (/[A-Z]/.test(p)) charset += 26;
  if (/[0-9]/.test(p)) charset += 10;
  if (/[^A-Za-z0-9]/.test(p)) charset += 32;
  if (charset === 0) charset = 1;

  // Entropía en bits
  let entropy = p.length * Math.log2(charset);

  // Penalizaciones
  if (p.length < 6) entropy *= 0.4;                                         // muy corta
  if (/(.)\1{2,}/.test(p)) entropy *= 0.75;                                 // 3+ chars repetidos seguidos
  if (/(?:0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(p)) {
    entropy *= 0.55;                                                        // secuencias obvias
  }
  const lower = p.toLowerCase();
  if (COMMON_PWDS.some((c) => lower.includes(c))) entropy *= 0.2;          // contiene contraseña común

  // Mapeo bits → score (referencias OWASP/NIST aproximadas)
  if (entropy < 28)  return { score: 0, label: "Muy débil", color: "#EF4444" };
  if (entropy < 45)  return { score: 1, label: "Débil",     color: "#F97316" };
  if (entropy < 65)  return { score: 2, label: "Aceptable", color: "#F59E0B" };
  if (entropy < 90)  return { score: 3, label: "Buena",     color: "#22F1B5" };
  return                  { score: 4, label: "Fuerte",    color: "#10B981" };
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const strengthInfo = useMemo(() => strength(pwd), [pwd]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (pwd.length < 6) {
      setErr("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    const sb = getSupabaseBrowser();
    if (sb) {
      const { data, error } = await sb.auth.signUp({
        email,
        password: pwd,
        options: { data: { name } },
      });
      if (error) {
        setErr(error.message);
        setLoading(false);
        return;
      }
      // Si Supabase requiere confirmación, "session" será null y user existirá.
      if (!data.session && data.user) {
        setSent(true);
        setLoading(false);
        return;
      }
    } else {
      await new Promise((r) => setTimeout(r, 500));
    }

    router.push("/dashboard");
    router.refresh();
  }

  if (sent) {
    return (
      <div className="card p-7 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-success/15 ring-1 ring-success/30">
          <MailCheck className="h-5 w-5 text-emerald-300" />
        </div>
        <h1 className="mt-3 text-xl font-bold">Revisa tu email</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Te hemos enviado un enlace de confirmación a <span className="font-medium text-ink">{email}</span>.
          Click en el enlace para activar tu cuenta.
        </p>
        <p className="mt-2 text-[11px] text-ink-dim">
          ¿No te llega? Revisa la carpeta de <strong>spam</strong>. Puede tardar 1-2 minutos.
        </p>
        <Link href="/login" className="mt-5 inline-block text-sm text-brand hover:underline">
          Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="card p-7">
      <h1 className="text-2xl font-bold">Crea tu personaje</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Empieza tu RPG personal. {isSupabaseConfigured() ? "" : <span className="text-xp">(modo demo)</span>}
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="text"
            required
            autoComplete="name"
            placeholder="Tu nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
        </div>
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
            minLength={6}
            autoComplete="new-password"
            placeholder="Contraseña (mín. 6)"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-10 py-3 text-sm outline-none focus:border-brand/40"
          />
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink"
            aria-label={showPwd ? "Ocultar" : "Mostrar"}
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {pwd && (
          <div>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-1 flex-1 rounded-full transition"
                  style={{
                    background: i < strengthInfo.score ? strengthInfo.color : "rgba(255,255,255,0.06)",
                  }}
                />
              ))}
            </div>
            <div className="mt-1 text-[10px]" style={{ color: strengthInfo.color }}>
              {strengthInfo.label}
            </div>
          </div>
        )}

        {err && (
          <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-2.5 text-xs text-red-300">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{err}</span>
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full">
          Comenzar mi RPG <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        ¿Ya tienes cuenta? <Link href="/login" className="text-brand hover:underline">Inicia sesión</Link>
      </p>
    </div>
  );
}

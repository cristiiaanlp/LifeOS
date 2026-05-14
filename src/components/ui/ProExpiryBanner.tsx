"use client";

import Link from "next/link";
import { useUser } from "@/contexts/UserProvider";
import { AlertCircle, Crown } from "lucide-react";

export function ProExpiryBanner() {
  const { profile } = useUser();
  if (!profile.proUntil) return null;

  const until = new Date(profile.proUntil);
  const ms = until.getTime() - Date.now();
  const days = Math.ceil(ms / 86400000);

  // Si caducó
  if (ms < 0 && profile.isPro === false) {
    return (
      <div className="card mb-4 flex items-center gap-3 border-danger/30 bg-danger/5 p-3 text-sm">
        <AlertCircle className="h-5 w-5 shrink-0 text-red-300" />
        <div className="flex-1">
          <div className="font-semibold">Tu Pro ha expirado</div>
          <div className="text-[11px] text-ink-dim">
            Has vuelto al plan Free. Renueva para mantener los beneficios.
          </div>
        </div>
        <Link href="/pricing" className="btn-primary text-xs">
          Renovar
        </Link>
      </div>
    );
  }

  // Activo y queda <= 5 días: avisamos
  if (profile.isPro && ms > 0 && days <= 5) {
    return (
      <div className="card mb-4 flex items-center gap-3 border-xp/30 bg-xp/5 p-3 text-sm">
        <Crown className="h-5 w-5 shrink-0 text-xp" />
        <div className="flex-1">
          <div className="font-semibold">
            {days <= 1 ? "Tu Pro caduca hoy" : `Tu Pro caduca en ${days} días`}
          </div>
          <div className="text-[11px] text-ink-dim">
            Hasta {until.toLocaleDateString("es-ES")} · gestiona desde el portal de Stripe.
          </div>
        </div>
        <Link href="/profile" className="btn-ghost text-xs">
          Gestionar
        </Link>
      </div>
    );
  }

  return null;
}

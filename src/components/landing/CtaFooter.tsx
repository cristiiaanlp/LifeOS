"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function CtaFooter() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-20">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand/20 via-magenta/15 to-aurora/5 p-10 text-center">
        <div className="pointer-events-none absolute -inset-x-20 -top-20 h-60 bg-brand/25 blur-3xl" />
        <div className="pointer-events-none absolute -inset-x-20 -bottom-20 h-60 bg-magenta/20 blur-3xl" />
        <div className="relative">
          <Sparkles className="mx-auto mb-3 h-5 w-5 text-xp" />
          <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Empieza a <span className="text-gradient-brand">subir de nivel</span> hoy
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-ink-muted">
            Gratis para siempre. Sin tarjeta. 5 minutos para configurar tu vida como un RPG.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary text-base">
              Crear cuenta gratis <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/dashboard" className="btn-ghost text-base">
              Probar la demo
            </Link>
          </div>
        </div>
      </div>

      <footer className="mt-12 flex flex-col items-center justify-between gap-4 text-xs text-ink-dim sm:flex-row">
        <span>© {new Date().getFullYear()} LifeOS · Sube de nivel en la vida real.</span>
        <div className="flex gap-4">
          <a href="#" className="hover:text-ink">Privacidad</a>
          <a href="#" className="hover:text-ink">Términos</a>
          <a href="#" className="hover:text-ink">Contacto</a>
        </div>
      </footer>
    </section>
  );
}

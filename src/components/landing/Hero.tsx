"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Trophy, Zap } from "lucide-react";
import { DashboardMockup } from "./DashboardMockup";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-36">
      {/* glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[700px]">
        <div className="absolute left-1/2 top-0 h-[600px] w-[1100px] -translate-x-1/2 rounded-[50%] bg-brand/35 blur-[120px]" />
        <div className="absolute right-1/4 top-24 h-[500px] w-[700px] rounded-[50%] bg-aurora/25 blur-[140px]" />
        <div className="absolute left-1/4 top-48 h-[400px] w-[600px] rounded-[50%] bg-magenta/18 blur-[140px]" />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines opacity-30 mask-fade-b" />

      <div className="mx-auto max-w-6xl px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-ink-muted"
        >
          <Sparkles className="h-3.5 w-3.5 text-xp" />
          Productividad gamificada · Beta abierta
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="heading-display mx-auto mt-6 max-w-4xl text-balance text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
        >
          Sube de nivel
          <br />
          <span className="text-gradient-brand">en la vida real</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mx-auto mt-5 max-w-2xl text-balance text-base text-ink-muted sm:text-lg"
        >
          Convierte tus hábitos, estudios, entrenamiento y objetivos en un sistema RPG inteligente. Gana XP por cada acción real y mira cómo tu progreso se vuelve visible.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/register" className="btn-primary text-base">
            Comenzar gratis <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/dashboard" className="btn-ghost text-base">
            Ver demo en vivo
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-6 flex items-center justify-center gap-4 text-xs text-ink-dim"
        >
          <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-xp" /> Sin tarjeta</span>
          <span className="h-1 w-1 rounded-full bg-white/15" />
          <span className="flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5 text-success" /> +12.000 niveles ganados</span>
        </motion.div>

        {/* mockup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="relative mx-auto mt-16 max-w-5xl"
        >
          <div className="absolute -inset-x-10 -inset-y-6 -z-10 bg-gradient-to-br from-brand/35 via-magenta/20 to-aurora/10 blur-3xl" />
          <DashboardMockup />
        </motion.div>
      </div>
    </section>
  );
}

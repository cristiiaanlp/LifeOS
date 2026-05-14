"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function LandingNavbar() {
  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div className="mx-auto mt-4 max-w-6xl px-4">
        <div className="glass-strong flex items-center justify-between rounded-2xl px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand via-violet to-magenta shadow-glow">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">LifeOS</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-ink-muted md:flex">
            <a href="#features" className="hover:text-ink">Funciones</a>
            <a href="#rpg" className="hover:text-ink">Sistema RPG</a>
            <a href="#coach" className="hover:text-ink">Coach IA</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost text-sm">Iniciar sesión</Link>
            <Link href="/register" className="btn-primary text-sm">Comenzar gratis</Link>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

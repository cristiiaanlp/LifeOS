"use client";

import { useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Brain, Send, Sparkles, Wand2, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { habits, financeGoals } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useProUpsell } from "@/contexts/ProUpsellProvider";
import { cn } from "@/lib/utils";

type Msg = { id: string; role: "user" | "coach"; text: string; live?: boolean };

const QUICK = [
  { label: "Lectura del día", prompt: "Dame una lectura corta de mi día actual y 2 acciones concretas." },
  { label: "Reorganiza mi tarde", prompt: "Reorganiza mi tarde priorizando estudio y entrenamiento." },
  { label: "¿Qué hábito sumar?", prompt: "Basado en mis stats actuales, ¿qué hábito debería incorporar?" },
  { label: "Modo recuperación", prompt: "Estoy quemado. Diseña un día ligero pero productivo." },
];

export default function CoachPage() {
  const { profile: user, stats, isDemo } = useUser();
  const upsell = useProUpsell();
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    {
      id: "m0",
      role: "coach",
      text:
        `Hola ${user.name} 👋 Soy tu coach de LifeOS. He revisado tu día: ` +
        `nivel ${user.level}, racha ${user.streak} días. ` +
        `Pregúntame lo que quieras o usa una sugerencia rápida abajo.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Cargar historial del servidor al montar (solo si no es demo)
  useEffect(() => {
    if (isDemo) return;
    let mounted = true;
    fetch("/api/coach", { method: "GET" })
      .then((r) => r.json())
      .then((data: { messages?: { id: string; role: "user" | "coach"; content: string; mode?: string }[] }) => {
        if (!mounted) return;
        const history = data.messages ?? [];
        if (history.length > 0) {
          setMsgs(history.map((m) => ({ id: m.id, role: m.role, text: m.content, live: m.mode === "live" })));
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [isDemo]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  async function send(prompt: string) {
    if (!prompt.trim() || loading) return;
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", text: prompt };
    setMsgs((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const r = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: prompt,
          context: {
            user: { level: user.level, streak: user.streak, title: user.title },
            stats,
            habits: habits.map((h) => ({
              name: h.name, streak: h.streak, doneToday: h.doneToday,
            })),
            financeGoals: financeGoals.map((g) => ({ name: g.name, saved: g.saved, target: g.target })),
          },
        }),
      });
      const data = await r.json();
      const isLive = data.mode === "live";
      setMsgs((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "coach", text: data.reply ?? "(sin respuesta)", live: isLive },
      ]);
      if (r.status === 429 && data.isPro === false) {
        // Soft upsell tras 1.2s para que el usuario lea el mensaje
        setTimeout(() => upsell.open("coach_limit"), 1200);
      }
    } catch {
      setMsgs((m) => [...m, { id: crypto.randomUUID(), role: "coach", text: "Me quedé sin conexión un momento. Inténtalo de nuevo." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar title="Coach IA" subtitle="Tu mentor personal, conectado a tus datos" />

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-8 flex h-[70vh] flex-col p-0">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-3">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-magenta/15 ring-1 ring-magenta/30">
                <Brain className="h-4 w-4 text-magenta" />
              </div>
              <div>
                <div className="text-sm font-semibold">Coach</div>
                <div className="text-[11px] text-ink-dim">Lee tus stats, hábitos y objetivos en tiempo real</div>
              </div>
            </div>
            <span className="rounded-full border border-magenta/30 bg-magenta/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-pink-200">
              Claude · Sonnet 4.6
            </span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
            <AnimatePresence initial={false}>
              {msgs.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl border px-3.5 py-2.5 text-sm",
                      m.role === "user"
                        ? "border-brand/40 bg-brand/15 text-blue-100"
                        : "border-white/5 bg-white/[0.03] text-ink"
                    )}
                  >
                    {m.text}
                    {m.role === "coach" && m.live && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-pink-300">
                        <Sparkles className="h-3 w-3" /> Respuesta en vivo
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl border border-white/5 bg-white/[0.03] px-3 py-2">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={endRef} />
          </div>

          <form
            className="flex items-center gap-2 border-t border-white/5 px-3 py-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregúntale a tu coach…"
              className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm outline-none focus:border-magenta/40"
            />
            <Button type="submit" loading={loading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Card>

        <div className="col-span-12 space-y-4 lg:col-span-4">
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-magenta" />
              <h3 className="text-sm font-semibold">Acciones rápidas</h3>
            </div>
            <div className="space-y-2">
              {QUICK.map((q) => (
                <button
                  key={q.label}
                  onClick={() => send(q.prompt)}
                  className="w-full rounded-xl border border-white/5 bg-white/[0.02] p-3 text-left text-sm transition hover:border-magenta/30 hover:bg-magenta/5"
                >
                  <div className="font-medium">{q.label}</div>
                  <div className="text-[11px] text-ink-dim">{q.prompt}</div>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-xp" />
              <h3 className="text-sm font-semibold">Estado actual</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white/[0.02] p-2">
                <div className="text-ink-dim">Nivel</div>
                <div className="text-base font-bold">{user.level}</div>
              </div>
              <div className="rounded-lg bg-white/[0.02] p-2">
                <div className="text-ink-dim">Racha</div>
                <div className="text-base font-bold">{user.streak} d</div>
              </div>
              <div className="rounded-lg bg-white/[0.02] p-2">
                <div className="text-ink-dim">Hábitos hoy</div>
                <div className="text-base font-bold">{habits.filter(h=>h.doneToday).length}/{habits.length}</div>
              </div>
              <div className="rounded-lg bg-white/[0.02] p-2">
                <div className="text-ink-dim">XP totales</div>
                <div className="text-base font-bold">{user.xp.toLocaleString("es-ES")}</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

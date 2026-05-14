"use client";

import { useCallback, useEffect, useState } from "react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TaskFormModal, type TaskDraft } from "@/components/tasks/TaskFormModal";
import { tasks as seed } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { useConfirm } from "@/contexts/ConfirmProvider";
import {
  createTask,
  deleteTask,
  listTasksToday,
  statForCategory,
  toggleTaskDone,
  updateTask,
} from "@/services/tasks";
import { awardXp } from "@/services/xp";
import { computeXp } from "@/lib/xp-formula";
import { refreshQuestProgress } from "@/services/quests";
import { fireConfetti } from "@/lib/confetti";
import { playCheckin, playCritical, playLevelUp } from "@/lib/sounds";
import type { Task } from "@/types";
import { Brain, CalendarDays, ListTodo, Pencil, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 14 }, (_, i) => i + 8); // 08:00 – 21:00

const CAT_COLOR: Record<string, string> = {
  trabajo: "#06B6D4",
  estudio: "#A855F7",
  gym: "#FB7185",
  personal: "#22F1B5",
  casa: "#FBBF24",
};

function fmtH(h: number) {
  return `${h.toString().padStart(2, "0")}:00`;
}

export default function PlannerPage() {
  const { profile, isDemo, refresh, bumpData } = useUser();
  const toast = useToast();
  const confirm = useConfirm();
  const [items, setItems] = useState<Task[]>(isDemo ? seed : []);
  const [loading, setLoading] = useState(!isDemo);
  const [modalOpen, setModalOpen] = useState(false);
  const [defaultHour, setDefaultHour] = useState<string | undefined>();
  const [editing, setEditing] = useState<Task | null>(null);
  const [aiTip, setAiTip] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listTasksToday(profile.id);
    setItems(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function onCreateOrUpdate(draft: TaskDraft) {
    if (isDemo) {
      const xpReward = computeXp(draft.difficulty, draft.effort);
      if (editing) {
        setItems((cur) => cur.map((x) => (x.id === editing.id ? { ...x, ...draft, xpReward } : x)));
        toast.success("Tarea actualizada");
      } else {
        const newTask: Task = { id: crypto.randomUUID(), done: false, xpReward, ...draft };
        setItems((cur) => [...cur, newTask]);
        toast.success("Tarea creada");
      }
      setEditing(null);
      return;
    }
    try {
      if (editing) {
        await updateTask(editing.id, draft);
        toast.success("Tarea actualizada");
      } else {
        await createTask(profile.id, draft);
        toast.success("Tarea creada");
      }
      await reload();
      bumpData();
      setEditing(null);
    } catch {
      toast.error("No se pudo guardar la tarea");
    }
  }

  async function onToggle(t: Task) {
    if (isDemo) {
      setItems((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
      return;
    }
    const willBeDone = !t.done;
    setItems((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: willBeDone } : x)));
    try {
      await toggleTaskDone(t.id, willBeDone);
      const result = await awardXp(profile.id, statForCategory(t.category), willBeDone ? t.xpReward : -t.xpReward);
      await refresh();
      bumpData();
      if (willBeDone) {
        if (result?.crit) {
          playCritical();
          toast.success(`💥 CRIT! +${result.awarded} XP`, t.title);
        } else {
          playCheckin();
          const boost = result?.boostActive ? " (boost ×2)" : "";
          toast.success(`+${result?.awarded ?? t.xpReward} XP${boost}`, t.title);
        }
        if (result?.leveledUp) {
          playLevelUp();
          fireConfetti({ count: 110, origin: "center" });
        }
        const { newlyCompleted } = await refreshQuestProgress(profile.id);
        for (const q of newlyCompleted) {
          toast.success(`🎯 Misión completada · +${q.xp} XP`, q.label);
          await awardXp(profile.id, "discipline", q.xp);
        }
        if (newlyCompleted.length) fireConfetti({ count: 70, origin: "bottom" });
      }
      if (result?.newAchievements?.length) {
        for (const a of result.newAchievements) toast.achievement(a.name);
        fireConfetti({ count: 60, origin: "top" });
      }
    } catch {
      setItems((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: t.done } : x)));
      toast.error("No se pudo guardar el cambio");
    }
  }

  async function onDelete(t: Task) {
    const ok = await confirm({
      title: `¿Eliminar «${t.title}»?`,
      tone: "danger",
      confirmLabel: "Eliminar",
    });
    if (!ok) return;
    if (isDemo) {
      setItems((cur) => cur.filter((x) => x.id !== t.id));
      toast.info("Tarea eliminada");
      return;
    }
    try {
      await deleteTask(t.id);
      await reload();
      bumpData();
      toast.info("Tarea eliminada");
    } catch {
      toast.error("No se pudo eliminar");
    }
  }

  function openCreate(hour?: number) {
    setEditing(null);
    setDefaultHour(hour !== undefined ? `${hour.toString().padStart(2, "0")}:00` : undefined);
    setModalOpen(true);
  }

  function openEdit(t: Task) {
    setEditing(t);
    setDefaultHour(undefined);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  async function askAi() {
    setAiLoading(true);
    setAiTip(null);
    try {
      const r = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: "Reorganiza mi día priorizando estudio profundo, entrenamiento y descanso. Da 2-3 sugerencias concretas y cortas.",
          context: {
            tasks: items.map((t) => ({
              title: t.title,
              category: t.category,
              priority: t.priority,
              startsAt: t.startsAt,
              done: t.done,
            })),
          },
        }),
      });
      const data = await r.json();
      setAiTip(data.reply ?? "Sin respuesta del coach.");
    } catch {
      toast.error("El coach no respondió. Inténtalo de nuevo.");
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) {
    return (
      <>
        <TopBar title="Planner del día" subtitle="Cargando..." />
        <div className="card animate-pulse p-10" />
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <TopBar title="Planner del día" subtitle="Organiza tu día con bloques + IA" />
        <Card className="p-0">
          <EmptyState
            icon={ListTodo}
            title="Tu agenda está limpia"
            description="Añade tu primer bloque (clase, gym, trabajo) y la IA empezará a sugerirte cómo organizar tu día."
            color="#3B82F6"
            ctaLabel="Añadir bloque"
            onCta={() => openCreate()}
          />
        </Card>
        <TaskFormModal
          open={modalOpen}
          onClose={closeModal}
          onSubmit={onCreateOrUpdate}
          defaultStart={defaultHour}
          initial={editing ?? undefined}
        />
      </>
    );
  }

  return (
    <>
      <TopBar title="Planner del día" subtitle="Organiza con bloques · sugerido por la IA" />

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand" />
                <h3 className="text-sm font-semibold">
                  Hoy · {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "2-digit", month: "long" })}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={askAi} loading={aiLoading}>
                  <Wand2 className="h-4 w-4 text-magenta" /> Reorganizar con IA
                </Button>
                <Button size="sm" onClick={() => openCreate()}><Plus className="h-4 w-4" /> Bloque</Button>
              </div>
            </div>

            <div className="relative">
              {HOURS.map((h) => {
                const blocks = items.filter((t) => {
                  if (!t.startsAt) return false;
                  return new Date(t.startsAt).getHours() === h;
                });
                return (
                  <div key={h} className="grid grid-cols-[56px_1fr] gap-3 border-t border-white/5 py-2 first:border-t-0">
                    <button
                      onClick={() => openCreate(h)}
                      className="text-left text-[11px] text-ink-dim transition hover:text-ink"
                      title="Añadir aquí"
                    >
                      {fmtH(h)}
                    </button>
                    <div className="flex flex-col gap-2">
                      {blocks.map((t, i) => {
                        const dur = t.durationMin ?? 60;
                        const color = CAT_COLOR[t.category];
                        return (
                          <motion.div
                            key={t.id}
                            layout
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className={cn(
                              "group relative rounded-xl border p-2.5 shadow-card transition",
                              t.done && "opacity-60"
                            )}
                            style={{
                              background: `linear-gradient(90deg, ${color}22, ${color}06)`,
                              borderColor: `${color}55`,
                            }}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                onClick={() => onToggle(t)}
                                className="min-w-0 flex-1 cursor-pointer text-left"
                              >
                                <div className={cn("text-sm font-medium", t.done && "line-through")}>{t.title}</div>
                                <div className="text-[11px] text-ink-dim">
                                  {fmtH(h)} · {dur} min · +{t.xpReward} XP
                                </div>
                              </button>
                              <div className="flex items-center gap-1">
                                <span
                                  className="rounded px-1.5 py-0.5 text-[10px] capitalize"
                                  style={{ background: `${color}1a`, color }}
                                >
                                  {t.category}
                                </span>
                                {!isDemo && (
                                  <>
                                    <button
                                      onClick={() => openEdit(t)}
                                      className="grid h-6 w-6 place-items-center rounded text-ink-dim opacity-0 transition group-hover:opacity-100 hover:bg-white/[0.05] hover:text-ink"
                                      title="Editar"
                                    >
                                      <Pencil className="h-3 w-3" />
                                    </button>
                                    <button
                                      onClick={() => onDelete(t)}
                                      className="grid h-6 w-6 place-items-center rounded text-ink-dim opacity-0 transition group-hover:opacity-100 hover:bg-danger/10 hover:text-red-300"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <Card className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-magenta/30 blur-3xl" />
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-magenta/15 ring-1 ring-magenta/30">
                  <Brain className="h-4 w-4 text-magenta" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Sugerencias de la IA</h3>
                  <p className="text-[11px] text-ink-dim">Basado en tu día</p>
                </div>
              </div>
              <Button size="sm" variant="ghost" onClick={askAi} loading={aiLoading}>
                <Wand2 className="h-3.5 w-3.5 text-magenta" />
              </Button>
            </div>
            {aiTip ? (
              <div className="rounded-xl border border-magenta/20 bg-magenta/5 p-3 text-sm text-ink-muted whitespace-pre-wrap">
                {aiTip}
              </div>
            ) : (
              <ul className="space-y-2 text-sm">
                <li className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-ink-muted">
                  <span className="mr-1 text-magenta">›</span> Bloquea estudio profundo de 10–12h: esa franja rinde +28% en promedio.
                </li>
                <li className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-ink-muted">
                  <span className="mr-1 text-magenta">›</span> Si hay gym y reunión el mismo día, gym antes de las 18h.
                </li>
                <li className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-ink-muted">
                  <span className="mr-1 text-magenta">›</span> Cierra el día con 30 min de lectura para mantener la racha.
                </li>
              </ul>
            )}
          </Card>

          <Card>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-xp" /> Posible XP hoy
            </h3>
            <div className="text-3xl font-extrabold text-gradient-xp">
              +{items.reduce((a, b) => a + b.xpReward, 0)} XP
            </div>
            <p className="mt-1 text-xs text-ink-dim">si completas todos los bloques</p>
          </Card>
        </div>
      </div>

      <TaskFormModal
        open={modalOpen}
        onClose={closeModal}
        onSubmit={onCreateOrUpdate}
        defaultStart={defaultHour}
        initial={editing ?? undefined}
      />
    </>
  );
}

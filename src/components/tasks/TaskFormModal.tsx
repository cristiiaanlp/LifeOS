"use client";

import { useEffect, useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { Difficulty, Effort, Task } from "@/types";
import { DIFFICULTIES, EFFORTS, computeXp } from "@/lib/xp-formula";
import { cn } from "@/lib/utils";
import { Sparkles, Zap } from "lucide-react";

const CATEGORIES: { value: Task["category"]; label: string; color: string }[] = [
  { value: "trabajo",  label: "Trabajo",  color: "#06B6D4" },
  { value: "estudio",  label: "Estudio",  color: "#A855F7" },
  { value: "gym",      label: "Gym",      color: "#FB7185" },
  { value: "personal", label: "Personal", color: "#22F1B5" },
  { value: "casa",     label: "Casa",     color: "#FBBF24" },
];

const PRIORITIES: { value: Task["priority"]; label: string }[] = [
  { value: "low",  label: "Baja" },
  { value: "med",  label: "Media" },
  { value: "high", label: "Alta" },
];

export type TaskDraft = {
  title: string;
  category: Task["category"];
  priority: Task["priority"];
  startsAt?: string;
  endsAt?: string;
  durationMin?: number;
  difficulty: Difficulty;
  effort: Effort;
};

function todayAtISO(time: string) {
  if (!time) return undefined;
  const [hh, mm] = time.split(":").map((n) => parseInt(n));
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

function isoToTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

// Sugerir effort según duración elegida
function effortFromDuration(min: number): Effort {
  if (min < 15) return "xs";
  if (min < 30) return "sm";
  if (min < 60) return "md";
  return "lg";
}

export function TaskFormModal({
  open,
  onClose,
  onSubmit,
  defaultStart,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: TaskDraft) => Promise<void> | void;
  defaultStart?: string;
  initial?: Task;
}) {
  const editing = !!initial;
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Task["category"]>("personal");
  const [priority, setPriority] = useState<Task["priority"]>("med");
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState(60);
  const [difficulty, setDifficulty] = useState<Difficulty>("medio");
  const [effort, setEffort] = useState<Effort>("md");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setTitle(initial.title);
        setCategory(initial.category);
        setPriority(initial.priority);
        setStart(isoToTime(initial.startsAt));
        setDuration(initial.durationMin ?? 60);
        setDifficulty(initial.difficulty);
        setEffort(initial.effort);
      } else {
        setTitle("");
        setCategory("personal");
        setPriority("med");
        setStart(defaultStart ?? "");
        setDuration(60);
        setDifficulty("medio");
        setEffort("md");
      }
    }
  }, [open, initial, defaultStart]);

  // Cuando el usuario cambia la duración, ajusta sugerencia de effort
  function onDurationChange(min: number) {
    setDuration(min);
    setEffort(effortFromDuration(min));
  }

  const xp = computeXp(difficulty, effort);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const startsAt = start ? todayAtISO(start) : undefined;
      let endsAt: string | undefined;
      if (startsAt && duration > 0) {
        const d = new Date(startsAt);
        d.setMinutes(d.getMinutes() + duration);
        endsAt = d.toISOString();
      }
      await onSubmit({
        title: title.trim(),
        category,
        priority,
        startsAt,
        endsAt,
        durationMin: duration || undefined,
        difficulty,
        effort,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Editar tarea" : "Nueva tarea"}
      subtitle="El XP se calcula automáticamente · sin trampas"
      size="lg"
    >
      <form onSubmit={submit} className="space-y-3">
        <Field label="Tarea">
          <input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Repasar álgebra lineal"
            className={inputClass}
          />
        </Field>

        <Field label="Categoría">
          <div className="grid grid-cols-5 gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-[11px] capitalize transition",
                  category === c.value
                    ? "text-ink"
                    : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink"
                )}
                style={
                  category === c.value
                    ? { background: `${c.color}1f`, borderColor: `${c.color}55` }
                    : undefined
                }
              >
                {c.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Prioridad">
          <div className="grid grid-cols-3 gap-1.5">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-[11px] transition",
                  priority === p.value
                    ? "border-brand/40 bg-brand/15 text-ink"
                    : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Hora de inicio (opcional)">
            <input
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Duración (min)">
            <input
              type="number"
              min={0}
              max={600}
              step={5}
              value={duration}
              onChange={(e) => onDurationChange(parseInt(e.target.value || "0"))}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Dificultad" hint="Cuán exigente es esta tarea — sé honesto.">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setDifficulty(d.key)}
                className={cn(
                  "rounded-lg border p-2 text-left transition",
                  difficulty === d.key
                    ? "text-ink"
                    : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink"
                )}
                style={
                  difficulty === d.key
                    ? { background: `${d.color}1f`, borderColor: `${d.color}55` }
                    : undefined
                }
              >
                <div className="text-xs font-semibold">{d.label}</div>
                <div className="mt-0.5 line-clamp-2 text-[10px] text-ink-dim">{d.example}</div>
                <div className="mt-1 text-[10px] tabular-nums" style={{ color: d.color }}>×{d.mult}</div>
              </button>
            ))}
          </div>
        </Field>

        <Field label="Esfuerzo" hint="Se ajusta automáticamente con la duración, pero puedes afinarlo.">
          <div className="grid grid-cols-4 gap-1.5">
            {EFFORTS.map((e) => (
              <button
                key={e.key}
                type="button"
                onClick={() => setEffort(e.key)}
                className={cn(
                  "rounded-lg border p-2 text-center transition",
                  effort === e.key
                    ? "border-brand/40 bg-brand/15 text-ink"
                    : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink"
                )}
              >
                <div className="text-xs font-semibold">{e.label}</div>
                <div className="text-[10px] text-ink-dim">{e.range}</div>
                <div className="mt-0.5 text-[10px] tabular-nums text-brand">×{e.mult}</div>
              </button>
            ))}
          </div>
        </Field>

        <div className="flex items-center justify-between rounded-xl border border-xp/30 bg-xp/10 px-3 py-2.5">
          <div className="flex items-center gap-2 text-xs text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-xp" />
            <span>XP al completar (automático)</span>
          </div>
          <div className="flex items-center gap-1 text-lg font-bold tabular-nums text-gradient-xp">
            <Zap className="h-4 w-4 text-xp" />
            +{xp}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>{editing ? "Guardar" : "Crear tarea"}</Button>
        </div>
      </form>
    </Modal>
  );
}

"use client";

import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { Difficulty, Effort, Habit, StatKey } from "@/types";
import { DIFFICULTIES, EFFORTS, computeXp } from "@/lib/xp-formula";
import { cn } from "@/lib/utils";
import { Sparkles, Zap } from "lucide-react";

const STATS: { key: StatKey; label: string; color: string }[] = [
  { key: "discipline",   label: "Disciplina",    color: "#06B6D4" },
  { key: "strength",     label: "Fuerza",        color: "#FB7185" },
  { key: "intelligence", label: "Inteligencia",  color: "#A855F7" },
  { key: "health",       label: "Salud",         color: "#22F1B5" },
  { key: "finance",      label: "Finanzas",      color: "#FBBF24" },
  { key: "productivity", label: "Productividad", color: "#10B981" },
];

const ICONS: { name: string; comp: any }[] = [
  { name: "Flame", comp: Icons.Flame },
  { name: "Dumbbell", comp: Icons.Dumbbell },
  { name: "BookOpen", comp: Icons.BookOpen },
  { name: "BookMarked", comp: Icons.BookMarked },
  { name: "Moon", comp: Icons.Moon },
  { name: "Sun", comp: Icons.Sun },
  { name: "Leaf", comp: Icons.Leaf },
  { name: "Heart", comp: Icons.Heart },
  { name: "Coffee", comp: Icons.Coffee },
  { name: "PiggyBank", comp: Icons.PiggyBank },
  { name: "Zap", comp: Icons.Zap },
  { name: "Sparkles", comp: Icons.Sparkles },
];

type Tmpl = {
  emoji: string;
  name: string;
  stat: StatKey;
  icon: string;
  difficulty: Difficulty;
  effort: Effort;
  cadence: "daily" | "weekdays" | "weekly";
};

const TEMPLATES: Tmpl[] = [
  { emoji: "💪", name: "Entrenar 45 min", stat: "strength",     icon: "Dumbbell",   difficulty: "dificil", effort: "md", cadence: "daily" },
  { emoji: "📚", name: "Estudiar 1 hora", stat: "intelligence", icon: "BookOpen",   difficulty: "dificil", effort: "lg", cadence: "daily" },
  { emoji: "📖", name: "Leer 20 páginas", stat: "intelligence", icon: "BookMarked", difficulty: "medio",   effort: "sm", cadence: "daily" },
  { emoji: "🌙", name: "Dormir 7h+",      stat: "health",       icon: "Moon",       difficulty: "medio",   effort: "lg", cadence: "daily" },
  { emoji: "🧘", name: "Meditar 10 min",  stat: "discipline",   icon: "Leaf",       difficulty: "facil",   effort: "xs", cadence: "daily" },
  { emoji: "💧", name: "Beber 2L de agua",stat: "health",       icon: "Heart",      difficulty: "facil",   effort: "xs", cadence: "daily" },
  { emoji: "💰", name: "Sin gasto impulsivo", stat: "finance",  icon: "PiggyBank",  difficulty: "medio",   effort: "xs", cadence: "daily" },
  { emoji: "🏃", name: "Cardio 30 min",   stat: "strength",     icon: "Zap",        difficulty: "dificil", effort: "md", cadence: "daily" },
];

export type HabitDraft = {
  name: string;
  icon: string;
  color: string;
  cadence: "daily" | "weekdays" | "weekly";
  difficulty: Difficulty;
  effort: Effort;
  stat: StatKey;
};

export function HabitFormModal({
  open,
  onClose,
  onSubmit,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: HabitDraft) => Promise<void> | void;
  initial?: Habit;
}) {
  const editing = !!initial;
  const [name, setName] = useState("");
  const [stat, setStat] = useState<StatKey>("discipline");
  const [icon, setIcon] = useState("Flame");
  const [cadence, setCadence] = useState<"daily" | "weekdays" | "weekly">("daily");
  const [difficulty, setDifficulty] = useState<Difficulty>("medio");
  const [effort, setEffort] = useState<Effort>("sm");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setName(initial.name);
        setStat(initial.stat);
        setIcon(initial.icon);
        setCadence(initial.cadence);
        setDifficulty(initial.difficulty);
        setEffort(initial.effort);
      } else {
        setName("");
        setStat("discipline");
        setIcon("Flame");
        setCadence("daily");
        setDifficulty("medio");
        setEffort("sm");
      }
    }
  }, [open, initial]);

  const color = STATS.find((s) => s.key === stat)?.color ?? "#06B6D4";
  const xp = computeXp(difficulty, effort);

  function applyTemplate(t: Tmpl) {
    setName(t.name);
    setStat(t.stat);
    setIcon(t.icon);
    setDifficulty(t.difficulty);
    setEffort(t.effort);
    setCadence(t.cadence);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await onSubmit({ name: name.trim(), icon, color, cadence, difficulty, effort, stat });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Editar hábito" : "Nuevo hábito"}
      subtitle="El XP se calcula automáticamente · sin trampas"
      size="lg"
    >
      <form onSubmit={submit} className="space-y-3">
        {!editing && (
          <Field label="Plantillas rápidas" hint="Click para autocompletar todo. Después puedes ajustar.">
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => applyTemplate(t)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-ink-muted transition hover:border-brand/40 hover:bg-brand/10 hover:text-ink"
                >
                  <span>{t.emoji}</span>
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          </Field>
        )}

        <Field label="Nombre">
          <input
            autoFocus
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Entrenar 45 min"
            className={inputClass}
          />
        </Field>

        <Field label="Atributo que sube">
          <div className="grid grid-cols-3 gap-1.5">
            {STATS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setStat(s.key)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-[11px] transition",
                  stat === s.key
                    ? "text-ink"
                    : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink"
                )}
                style={
                  stat === s.key
                    ? { background: `${s.color}1f`, borderColor: `${s.color}55` }
                    : undefined
                }
              >
                {s.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Icono">
          <div className="grid grid-cols-6 gap-1.5">
            {ICONS.map(({ name: n, comp: I }) => (
              <button
                key={n}
                type="button"
                onClick={() => setIcon(n)}
                className={cn(
                  "grid h-10 w-full place-items-center rounded-lg border transition",
                  icon === n
                    ? "border-white/20 bg-white/[0.06]"
                    : "border-white/5 bg-white/[0.02] hover:border-white/10"
                )}
                style={icon === n ? { color, boxShadow: `0 0 18px ${color}55 inset` } : undefined}
              >
                <I className="h-4 w-4" />
              </button>
            ))}
          </div>
        </Field>

        <Field label="Dificultad" hint="Sé honesto. Esto define cuánto XP vale.">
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

        <Field label="Tiempo / esfuerzo" hint="Cuánto te lleva cada check-in">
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

        <Field label="Frecuencia">
          <select
            value={cadence}
            onChange={(e) => setCadence(e.target.value as any)}
            className={inputClass}
          >
            <option value="daily">Diario</option>
            <option value="weekdays">Lun–Vie</option>
            <option value="weekly">Semanal</option>
          </select>
        </Field>

        {/* XP preview — no editable */}
        <div className="flex items-center justify-between rounded-xl border border-xp/30 bg-xp/10 px-3 py-2.5">
          <div className="flex items-center gap-2 text-xs text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-xp" />
            <span>XP por check-in (automático)</span>
          </div>
          <div className="flex items-center gap-1 text-lg font-bold tabular-nums text-gradient-xp">
            <Zap className="h-4 w-4 text-xp" />
            +{xp}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>{editing ? "Guardar" : "Crear hábito"}</Button>
        </div>
      </form>
    </Modal>
  );
}

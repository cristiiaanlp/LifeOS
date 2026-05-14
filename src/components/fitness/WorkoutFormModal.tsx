"use client";

import { useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const TYPES = ["Push", "Pull", "Legs", "Full Body", "Cardio", "Otro"];

export type WorkoutDraft = {
  type: string;
  date: string;
  minutes: number;
  calories: number;
  prs?: string[];
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function WorkoutFormModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (d: WorkoutDraft) => Promise<void> | void;
}) {
  const [type, setType] = useState("Push");
  const [date, setDate] = useState(todayStr());
  const [minutes, setMinutes] = useState(45);
  const [calories, setCalories] = useState(350);
  const [pr, setPr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!type || minutes <= 0) return;
    setLoading(true);
    try {
      await onSubmit({
        type,
        date,
        minutes,
        calories,
        prs: pr.trim() ? [pr.trim()] : undefined,
      });
      setType("Push");
      setDate(todayStr());
      setMinutes(45);
      setCalories(350);
      setPr("");
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo entrenamiento" subtitle="Cada minuto suma +1 XP a Fuerza">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Tipo">
          <div className="grid grid-cols-3 gap-1.5">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-[11px] transition",
                  type === t
                    ? "border-magenta/40 bg-magenta/15 text-ink"
                    : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha">
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Minutos">
            <input
              type="number" required min={5} max={300} step={5}
              value={minutes} onChange={(e) => setMinutes(parseInt(e.target.value || "0"))}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Calorías quemadas (estimadas)">
          <input
            type="number" min={0} max={3000} step={10}
            value={calories} onChange={(e) => setCalories(parseInt(e.target.value || "0"))}
            className={inputClass}
          />
        </Field>

        <Field label="Récord personal (opcional)" hint="Ej. «Banca 90kg x5»">
          <input value={pr} onChange={(e) => setPr(e.target.value)} className={inputClass} />
        </Field>

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>Registrar</Button>
        </div>
      </form>
    </Modal>
  );
}

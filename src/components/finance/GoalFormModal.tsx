"use client";

import { useEffect, useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { FinanceGoal } from "@/types";

const EMOJIS = ["🎯", "🖥️", "🚗", "🏠", "📦", "🗾", "📱", "🎮", "✈️", "💻", "💍", "📚"];

export type GoalDraft = {
  name: string;
  emoji: string;
  target: number;
  saved: number;
  monthly: number;
  deadline?: string;
};

export function GoalFormModal({
  open,
  onClose,
  onSubmit,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (d: GoalDraft) => Promise<void> | void;
  initial?: FinanceGoal;
}) {
  const editing = !!initial;
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [target, setTarget] = useState<string>("1000");
  const [saved, setSaved] = useState<string>("0");
  const [monthly, setMonthly] = useState<string>("100");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setName(initial.name);
        setEmoji(initial.emoji);
        setTarget(String(initial.target));
        setSaved(String(initial.saved));
        setMonthly(String(initial.monthly));
        setDeadline(initial.deadline ?? "");
      } else {
        setName("");
        setEmoji("🎯");
        setTarget("1000");
        setSaved("0");
        setMonthly("100");
        setDeadline("");
      }
    }
  }, [open, initial]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = parseFloat(target);
    if (!name.trim() || !t || t <= 0) return;
    setLoading(true);
    try {
      await onSubmit({
        name: name.trim(),
        emoji,
        target: t,
        saved: parseFloat(saved) || 0,
        monthly: parseFloat(monthly) || 0,
        deadline: deadline || undefined,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Editar objetivo" : "Nuevo objetivo"} subtitle="Define qué quieres conseguir">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Nombre">
          <input
            autoFocus required
            value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Coche, PC, viaje a Japón..."
            className={inputClass}
          />
        </Field>

        <Field label="Icono">
          <div className="grid grid-cols-6 gap-1.5">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={cn(
                  "grid h-10 place-items-center rounded-lg border text-lg transition",
                  emoji === e
                    ? "border-xp/40 bg-xp/15"
                    : "border-white/5 bg-white/[0.02] hover:border-white/15"
                )}
              >
                {e}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Meta (€)">
            <input
              type="number" required min={1} step={50}
              value={target} onChange={(e) => setTarget(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Ya ahorrado (€)">
            <input
              type="number" min={0} step={10}
              value={saved} onChange={(e) => setSaved(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Mensual (€)">
            <input
              type="number" min={0} step={10}
              value={monthly} onChange={(e) => setMonthly(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Fecha límite (opc.)">
            <input
              type="date"
              value={deadline} onChange={(e) => setDeadline(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>{editing ? "Guardar" : "Crear objetivo"}</Button>
        </div>
      </form>
    </Modal>
  );
}

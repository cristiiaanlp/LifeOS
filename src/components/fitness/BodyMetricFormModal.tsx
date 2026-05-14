"use client";

import { useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export type BodyMetricDraft = {
  date: string;
  weightKg: number;
  bodyFat?: number;
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function BodyMetricFormModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (d: BodyMetricDraft) => Promise<void> | void;
}) {
  const [date, setDate] = useState(todayStr());
  const [weight, setWeight] = useState<string>("");
  const [bodyFat, setBodyFat] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const w = parseFloat(weight);
    if (!w || w <= 0) return;
    setLoading(true);
    try {
      await onSubmit({
        date,
        weightKg: w,
        bodyFat: bodyFat ? parseFloat(bodyFat) : undefined,
      });
      setDate(todayStr());
      setWeight("");
      setBodyFat("");
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Registrar peso" subtitle="Mide tu progreso a lo largo del tiempo">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Fecha">
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Peso (kg)">
          <input
            type="number" required step="0.1" min={20} max={300}
            value={weight} onChange={(e) => setWeight(e.target.value)}
            placeholder="80.5"
            className={inputClass}
          />
        </Field>
        <Field label="% Grasa corporal (opcional)">
          <input
            type="number" step="0.1" min={3} max={60}
            value={bodyFat} onChange={(e) => setBodyFat(e.target.value)}
            className={inputClass}
          />
        </Field>
        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>Guardar</Button>
        </div>
      </form>
    </Modal>
  );
}

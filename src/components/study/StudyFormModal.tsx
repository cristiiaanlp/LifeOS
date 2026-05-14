"use client";

import { useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export type StudyDraft = {
  subject: string;
  minutes: number;
  date: string;
  notes?: string;
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function StudyFormModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (d: StudyDraft) => Promise<void> | void;
}) {
  const [subject, setSubject] = useState("");
  const [minutes, setMinutes] = useState(45);
  const [date, setDate] = useState(todayStr());
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || minutes <= 0) return;
    setLoading(true);
    try {
      await onSubmit({
        subject: subject.trim(),
        minutes,
        date,
        notes: notes.trim() || undefined,
      });
      setSubject("");
      setMinutes(45);
      setDate(todayStr());
      setNotes("");
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nueva sesión de estudio" subtitle="Cada minuto suma +1 XP a Inteligencia">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Materia">
          <input
            autoFocus
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ej. Cálculo II"
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Minutos">
            <input
              type="number"
              required
              min={5}
              max={600}
              step={5}
              value={minutes}
              onChange={(e) => setMinutes(parseInt(e.target.value || "0"))}
              className={inputClass}
            />
          </Field>
          <Field label="Fecha">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Notas (opcional)">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Temas vistos, dudas..."
            className={inputClass + " resize-none"}
          />
        </Field>

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>Registrar sesión</Button>
        </div>
      </form>
    </Modal>
  );
}

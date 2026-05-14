"use client";

import { useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Comida", "Salud", "Ocio", "Estudio", "Movilidad", "Ingresos", "Otros"];

export type TransactionDraft = {
  date: string;
  label: string;
  amount: number;
  category: string;
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function TransactionFormModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (d: TransactionDraft) => Promise<void> | void;
}) {
  const [kind, setKind] = useState<"gasto" | "ingreso">("gasto");
  const [date, setDate] = useState(todayStr());
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState("Comida");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = parseFloat(amount);
    if (!label.trim() || !v || v <= 0) return;
    setLoading(true);
    try {
      const signed = kind === "gasto" ? -Math.abs(v) : Math.abs(v);
      await onSubmit({
        date,
        label: label.trim(),
        amount: signed,
        category: kind === "ingreso" ? "Ingresos" : category,
      });
      setLabel("");
      setAmount("");
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo movimiento">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Tipo">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button" onClick={() => setKind("gasto")}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm transition",
                kind === "gasto"
                  ? "border-danger/40 bg-danger/10 text-red-300"
                  : "border-white/5 bg-white/[0.02] text-ink-muted"
              )}
            >Gasto</button>
            <button
              type="button" onClick={() => setKind("ingreso")}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm transition",
                kind === "ingreso"
                  ? "border-success/40 bg-success/10 text-emerald-300"
                  : "border-white/5 bg-white/[0.02] text-ink-muted"
              )}
            >Ingreso</button>
          </div>
        </Field>

        <Field label="Descripción">
          <input
            autoFocus required
            value={label} onChange={(e) => setLabel(e.target.value)}
            placeholder="Ej. Café, gym mensual, sueldo..."
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Cantidad (€)">
            <input
              type="number" required min={0.01} step="0.01"
              value={amount} onChange={(e) => setAmount(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Fecha">
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </Field>
        </div>

        {kind === "gasto" && (
          <Field label="Categoría">
            <select
              value={category} onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {CATEGORIES.filter((c) => c !== "Ingresos").map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
        )}

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>Registrar</Button>
        </div>
      </form>
    </Modal>
  );
}

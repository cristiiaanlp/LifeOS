"use client";

import { useEffect, useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { fmtCurrency, pct } from "@/lib/utils";
import type { FinanceGoal } from "@/types";

export function DepositModal({
  open,
  onClose,
  goal,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  goal: FinanceGoal | null;
  onSubmit: (amount: number) => Promise<void> | void;
}) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setAmount("");
  }, [open]);

  if (!goal) return null;

  const v = parseFloat(amount) || 0;
  const newSaved = Math.min(goal.target, goal.saved + v);
  const newPct = pct(newSaved, goal.target);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (v <= 0) return;
    setLoading(true);
    try {
      await onSubmit(v);
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Aportar a ${goal.emoji} ${goal.name}`}
      subtitle={`${fmtCurrency(goal.saved)} de ${fmtCurrency(goal.target)} · ${pct(goal.saved, goal.target).toFixed(0)}%`}
    >
      <form onSubmit={submit} className="space-y-3">
        <Field label="Cuánto vas a aportar (€)">
          <input
            autoFocus
            required
            type="number"
            min={0.01}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="50"
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-3 gap-1.5">
          {[goal.monthly, 50, 100, 200, 500].filter((n, i, arr) => n > 0 && arr.indexOf(n) === i).slice(0, 4).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(String(preset))}
              className="rounded-lg border border-white/5 bg-white/[0.02] px-2 py-1.5 text-[11px] text-ink-muted transition hover:border-white/15 hover:text-ink"
            >
              +{fmtCurrency(preset)}
            </button>
          ))}
        </div>

        {v > 0 && (
          <div className="rounded-xl border border-success/20 bg-success/5 p-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-emerald-200">
              <span>Nuevo total</span>
              <span className="tabular-nums">{fmtCurrency(newSaved)} / {fmtCurrency(goal.target)}</span>
            </div>
            <ProgressBar value={newPct} color="#10B981" glow height={6} />
            <div className="mt-1.5 text-[10px] text-ink-dim">
              {newPct.toFixed(0)}% · {newSaved >= goal.target ? "🎉 Meta alcanzada" : `Te quedan ${fmtCurrency(goal.target - newSaved)}`}
            </div>
          </div>
        )}

        <div className="mt-2 flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading} disabled={v <= 0}>Aportar</Button>
        </div>
      </form>
    </Modal>
  );
}

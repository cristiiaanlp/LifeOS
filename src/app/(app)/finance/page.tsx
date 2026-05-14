"use client";

import { useCallback, useEffect, useState } from "react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { GoalFormModal, type GoalDraft } from "@/components/finance/GoalFormModal";
import { TransactionFormModal, type TransactionDraft } from "@/components/finance/TransactionFormModal";
import { DepositModal } from "@/components/finance/DepositModal";
import { financeGoals as demoGoals, transactions as demoTx } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { useConfirm } from "@/contexts/ConfirmProvider";
import {
  createGoal,
  createTransaction,
  deleteGoal,
  deleteTransaction,
  listGoals,
  listTransactions,
  updateGoal,
  updateGoalSaved,
} from "@/services/finance";
import { awardXp } from "@/services/xp";
import { markQuestProgress } from "@/services/quests";
import { fireConfetti } from "@/lib/confetti";
import { playCheckin, playGoal, playLevelUp } from "@/lib/sounds";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useProUpsell } from "@/contexts/ProUpsellProvider";
import type { FinanceGoal, Transaction } from "@/types";
import { fmtCurrency, pct, daysAgoLabel } from "@/lib/utils";
import {
  ArrowDownLeft, ArrowUpRight, PiggyBank, Plus, Sparkles, Target,
  TrendingUp, Wallet, Pencil, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";

export default function FinancePage() {
  const { profile, isDemo, refresh, bumpData, dataVersion } = useUser();
  const toast = useToast();
  const confirm = useConfirm();
  const { limits } = useEntitlements();
  const upsell = useProUpsell();
  const [goals, setGoals] = useState<FinanceGoal[]>(isDemo ? demoGoals : []);
  const [tx, setTx] = useState<Transaction[]>(isDemo ? demoTx : []);
  const [loading, setLoading] = useState(!isDemo);
  const [goalModal, setGoalModal] = useState(false);
  const [txModal, setTxModal] = useState(false);
  const [depositGoal, setDepositGoal] = useState<FinanceGoal | null>(null);
  const [editingGoal, setEditingGoal] = useState<FinanceGoal | null>(null);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const [g, t] = await Promise.all([listGoals(profile.id), listTransactions(profile.id)]);
    setGoals(g);
    setTx(t);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  async function onCreateOrUpdateGoal(d: GoalDraft) {
    if (isDemo) {
      if (editingGoal) {
        setGoals((cur) => cur.map((g) => (g.id === editingGoal.id ? { ...g, ...d } : g)));
        toast.success("Objetivo actualizado");
      } else {
        setGoals((cur) => [...cur, { id: crypto.randomUUID(), ...d }]);
        toast.success("Objetivo creado", d.name);
      }
      setEditingGoal(null);
      return;
    }
    try {
      if (editingGoal) {
        await updateGoal(editingGoal.id, d);
        toast.success("Objetivo actualizado");
      } else {
        await createGoal(profile.id, d);
        const result = await awardXp(profile.id, "finance", 20);
        toast.success("Objetivo creado · +20 XP", d.name);
        if (result?.newAchievements?.length) {
          for (const a of result.newAchievements) toast.achievement(a.name);
        }
      }
      await Promise.all([reload(), refresh()]);
      bumpData();
      setEditingGoal(null);
    } catch {
      toast.error("No se pudo guardar el objetivo");
    }
  }

  async function onCreateTx(d: TransactionDraft) {
    if (isDemo) {
      setTx((cur) => [{ id: crypto.randomUUID(), ...d }, ...cur]);
      toast.success(d.amount >= 0 ? "Ingreso registrado" : "Gasto registrado");
      return;
    }
    try {
      await createTransaction(profile.id, d);
      if (d.amount > 0) await awardXp(profile.id, "finance", Math.min(50, Math.round(d.amount / 5)));
      await Promise.all([reload(), refresh()]);
      bumpData();
      toast.success(d.amount >= 0 ? `Ingreso +${fmtCurrency(d.amount)}` : `Gasto ${fmtCurrency(d.amount)}`);
    } catch {
      toast.error("No se pudo registrar el movimiento");
    }
  }

  async function onDeposit(amount: number) {
    if (!depositGoal) return;
    const newSaved = Math.min(depositGoal.target, depositGoal.saved + amount);
    if (isDemo) {
      setGoals((cur) => cur.map((g) => (g.id === depositGoal.id ? { ...g, saved: newSaved } : g)));
      toast.success(`+${fmtCurrency(amount)} aportado`, depositGoal.name);
      return;
    }
    try {
      await updateGoalSaved(depositGoal.id, newSaved);
      const xp = Math.min(60, Math.round(amount / 5));
      const result = await awardXp(profile.id, "finance", xp);
      await Promise.all([reload(), refresh()]);
      bumpData();
      const completed = newSaved >= depositGoal.target;
      if (completed) {
        playGoal();
        fireConfetti({ count: 140, origin: "center" });
        toast.success(`🎉 ¡«${depositGoal.name}» conseguido!`, `Meta de ${fmtCurrency(depositGoal.target)} alcanzada`);
      } else {
        playCheckin();
        const boost = result?.boostActive ? " (boost ×2)" : "";
        const critTag = result?.crit ? "💥 CRIT! " : "";
        toast.success(`${critTag}+${fmtCurrency(amount)} · +${result?.awarded ?? xp} XP${boost}`, depositGoal.name);
      }
      if (result?.leveledUp) {
        playLevelUp();
        fireConfetti({ count: 110, origin: "center" });
      }
      if (result?.newAchievements?.length) {
        for (const a of result.newAchievements) toast.achievement(a.name);
        fireConfetti({ count: 60, origin: "top" });
      }
      // Quest: aportar a un objetivo
      const { newlyCompleted } = await markQuestProgress(profile.id, "save_anything", 1);
      for (const q of newlyCompleted) {
        toast.success(`🎯 Misión completada · +${q.xp} XP`, q.label);
        await awardXp(profile.id, "discipline", q.xp);
      }
      if (newlyCompleted.length) fireConfetti({ count: 70, origin: "bottom" });
    } catch {
      toast.error("No se pudo aportar al objetivo");
    }
  }

  async function onDeleteGoal(g: FinanceGoal) {
    const ok = await confirm({
      title: `¿Eliminar «${g.name}»?`,
      description: "Perderás el progreso visible de este objetivo.",
      tone: "danger",
      confirmLabel: "Eliminar",
    });
    if (!ok) return;
    if (isDemo) {
      setGoals((cur) => cur.filter((x) => x.id !== g.id));
      toast.info("Objetivo eliminado");
      return;
    }
    try {
      await deleteGoal(g.id);
      await reload();
      bumpData();
      toast.info("Objetivo eliminado");
    } catch {
      toast.error("No se pudo eliminar");
    }
  }

  async function onDeleteTx(t: Transaction) {
    const ok = await confirm({
      title: `¿Eliminar «${t.label}»?`,
      tone: "danger",
      confirmLabel: "Eliminar",
    });
    if (!ok) return;
    if (isDemo) {
      setTx((cur) => cur.filter((x) => x.id !== t.id));
      toast.info("Movimiento eliminado");
      return;
    }
    try {
      await deleteTransaction(t.id);
      await reload();
      bumpData();
      toast.info("Movimiento eliminado");
    } catch {
      toast.error("No se pudo eliminar");
    }
  }

  function openCreateGoal() {
    // Free: 1 goal activo. Editar uno existente sí se permite.
    if (goals.length >= limits.goalsMax) {
      upsell.open("goal_limit");
      return;
    }
    setEditingGoal(null);
    setGoalModal(true);
  }
  function openEditGoal(g: FinanceGoal) {
    setEditingGoal(g);
    setGoalModal(true);
  }
  function closeGoalModal() {
    setGoalModal(false);
    setEditingGoal(null);
  }

  if (loading) {
    return (
      <>
        <TopBar title="Finanzas" subtitle="Cargando..." />
        <div className="card animate-pulse p-10" />
      </>
    );
  }

  if (goals.length === 0 && tx.length === 0) {
    return (
      <>
        <TopBar title="Finanzas" subtitle="Ahorro y objetivos visuales" />
        <Card className="p-0">
          <EmptyState
            icon={PiggyBank}
            title="Sin objetivos ni movimientos"
            description="Define qué quieres conseguir — PC, coche, viaje — y empieza a registrar gastos/ingresos. Ahorrar sube tu stat de Finanzas."
            color="#F59E0B"
            ctaLabel="Crear primer objetivo"
            onCta={openCreateGoal}
          />
        </Card>
        <GoalFormModal open={goalModal} onClose={closeGoalModal} onSubmit={onCreateOrUpdateGoal} initial={editingGoal ?? undefined} />
      </>
    );
  }

  const totalSaved = goals.reduce((a, b) => a + b.saved, 0);
  const totalTarget = goals.reduce((a, b) => a + b.target, 0);
  const month = tx.reduce((a, t) => a + t.amount, 0);
  const expenses = tx.filter((t) => t.amount < 0);
  const income = tx.filter((t) => t.amount > 0).reduce((a, b) => a + b.amount, 0);

  const byCat: Record<string, number> = {};
  for (const t of expenses) byCat[t.category] = (byCat[t.category] ?? 0) + Math.abs(t.amount);
  const catData = Object.entries(byCat).map(([cat, v]) => ({ cat, v: +v.toFixed(2) }));
  const catColor: Record<string, string> = {
    Comida: "#FBBF24", Salud: "#22F1B5", Ocio: "#FB7185",
    Estudio: "#A855F7", Movilidad: "#22D3EE", Otros: "#06B6D4",
  };

  return (
    <>
      <TopBar title="Finanzas" subtitle="Ahorro y objetivos visuales" />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-success/15 text-success ring-1 ring-success/30"><Wallet className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Ahorrado total</div>
            <div className="text-lg font-bold tabular-nums">{fmtCurrency(totalSaved)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand ring-1 ring-brand/30"><Target className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Meta total</div>
            <div className="text-lg font-bold tabular-nums">{fmtCurrency(totalTarget)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-xp/15 text-xp ring-1 ring-xp/30"><TrendingUp className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Balance reciente</div>
            <div className={"text-lg font-bold tabular-nums " + (month >= 0 ? "text-emerald-300" : "text-red-300")}>{fmtCurrency(month)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-magenta/15 text-magenta ring-1 ring-magenta/30"><Sparkles className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Objetivos</div>
            <div className="text-lg font-bold tabular-nums">{goals.length}</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Tus objetivos</h3>
                <p className="text-[11px] text-ink-dim">Avanza visualmente hacia lo que quieres</p>
              </div>
              <Button size="sm" onClick={openCreateGoal}><Plus className="h-4 w-4" /> Nuevo objetivo</Button>
            </div>
            {goals.length === 0 ? (
              <EmptyState
                icon={Target}
                title="Sin objetivos aún"
                description="PC, coche, viaje... pon una meta visual."
                color="#F59E0B"
                compact
                ctaLabel="Crear"
                onCta={openCreateGoal}
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {goals.map((g) => {
                  const p = pct(g.saved, g.target);
                  const completed = g.saved >= g.target;
                  return (
                    <div key={g.id} className="group rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-base">
                          <span className="text-xl">{g.emoji}</span>
                          <span className="font-semibold">{g.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={"rounded px-2 py-0.5 text-[11px] " + (completed ? "bg-success/15 text-emerald-300" : "bg-xp/10 text-amber-300")}>
                            {completed ? "✓ completado" : `${p.toFixed(0)}%`}
                          </span>
                          {!isDemo && (
                            <>
                              <button
                                onClick={() => openEditGoal(g)}
                                title="Editar"
                                className="grid h-7 w-7 place-items-center rounded text-ink-dim opacity-0 transition group-hover:opacity-100 hover:bg-white/[0.05] hover:text-ink"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => onDeleteGoal(g)}
                                title="Eliminar"
                                className="grid h-7 w-7 place-items-center rounded text-ink-dim opacity-0 transition group-hover:opacity-100 hover:bg-danger/10 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="mt-3">
                        <ProgressBar value={p} color="#F59E0B" glow={p > 75} height={8} shimmer={p > 90} />
                        <div className="mt-1 flex items-center justify-between text-[11px] text-ink-dim">
                          <span>{fmtCurrency(g.saved)} de {fmtCurrency(g.target)}</span>
                          <span>{fmtCurrency(g.monthly)}/mes</span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={completed ? "ghost" : "primary"}
                        className="mt-3 w-full"
                        onClick={() => setDepositGoal(g)}
                        disabled={completed}
                      >
                        <Plus className="h-3.5 w-3.5" /> {completed ? "Conseguido" : "Aportar"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {catData.length > 0 && (
            <Card>
              <div className="mb-3">
                <h3 className="text-sm font-semibold">Gastos por categoría</h3>
                <p className="text-[11px] text-ink-dim">Últimos {tx.length} movimientos</p>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={catData} layout="vertical" margin={{ top: 0, right: 6, left: 8, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="cat" stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={11} width={80} />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,0.04)" }}
                      contentStyle={{ background: "rgba(17,24,39,0.95)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 12, color: "#F9FAFB" }}
                      formatter={(v: number) => [fmtCurrency(v), "gasto"]}
                    />
                    <Bar dataKey="v" radius={[0, 6, 6, 0]}>
                      {catData.map((d) => (
                        <Cell key={d.cat} fill={catColor[d.cat] ?? "#3B82F6"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <Card>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <PiggyBank className="h-4 w-4 text-xp" /> Resumen
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.02] p-2.5">
                <span className="text-ink-muted">Ingresos</span>
                <span className="font-semibold text-emerald-300">{fmtCurrency(income)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.02] p-2.5">
                <span className="text-ink-muted">Gastos</span>
                <span className="font-semibold text-red-300">{fmtCurrency(expenses.reduce((a,b)=>a+b.amount,0))}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-success/20 bg-success/10 p-2.5">
                <span className="text-emerald-200">Balance</span>
                <span className="font-bold text-emerald-200">{fmtCurrency(month)}</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Movimientos</h3>
              <Button size="sm" variant="ghost" onClick={() => setTxModal(true)}>
                <Plus className="h-3.5 w-3.5" /> Añadir
              </Button>
            </div>
            {tx.length === 0 ? (
              <EmptyState icon={Wallet} title="Sin movimientos" color="#3B82F6" compact />
            ) : (
              <div className="space-y-1.5">
                {tx.slice(0, 10).map((t) => {
                  const pos = t.amount >= 0;
                  return (
                    <div key={t.id} className="group flex items-center justify-between rounded-lg px-2 py-2 hover:bg-white/[0.03]">
                      <div className="flex items-center gap-2">
                        <div className={"grid h-8 w-8 place-items-center rounded-lg ring-1 " + (pos ? "bg-success/15 text-success ring-success/30" : "bg-danger/10 text-red-300 ring-danger/20")}>
                          {pos ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="text-sm">{t.label}</div>
                          <div className="text-[10px] text-ink-dim">{t.category} · {daysAgoLabel(t.date)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className={"text-sm font-semibold tabular-nums " + (pos ? "text-emerald-300" : "text-red-300")}>
                          {pos ? "+" : ""}{fmtCurrency(t.amount)}
                        </div>
                        {!isDemo && (
                          <button
                            onClick={() => onDeleteTx(t)}
                            title="Eliminar"
                            className="grid h-6 w-6 place-items-center rounded text-ink-dim opacity-0 transition group-hover:opacity-100 hover:bg-danger/10 hover:text-red-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      <GoalFormModal open={goalModal} onClose={closeGoalModal} onSubmit={onCreateOrUpdateGoal} initial={editingGoal ?? undefined} />
      <TransactionFormModal open={txModal} onClose={() => setTxModal(false)} onSubmit={onCreateTx} />
      <DepositModal open={!!depositGoal} onClose={() => setDepositGoal(null)} goal={depositGoal} onSubmit={onDeposit} />
    </>
  );
}

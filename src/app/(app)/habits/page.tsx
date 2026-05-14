"use client";

import { useCallback, useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";
import { TopBar } from "@/components/nav/TopBar";
import { habits as seed } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { useConfirm } from "@/contexts/ConfirmProvider";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Heatmap } from "@/components/ui/Heatmap";
import { MonthCalendar } from "@/components/habits/MonthCalendar";
import { EmptyState } from "@/components/ui/EmptyState";
import { HabitFormModal, type HabitDraft } from "@/components/habits/HabitFormModal";
import { createHabit, deleteHabit, listHabits, toggleHabitToday, updateHabit } from "@/services/habits";
import { awardXp } from "@/services/xp";
import { computeXp } from "@/lib/xp-formula";
import { recomputeStreakAndShields } from "@/services/streak";
import { refreshQuestProgress } from "@/services/quests";
import { fireConfetti } from "@/lib/confetti";
import { playCheckin, playCritical, playLevelUp } from "@/lib/sounds";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useProUpsell } from "@/contexts/ProUpsellProvider";
import type { Habit } from "@/types";
import { Plus, Flame, Sparkles, Trophy, Trash2, Pencil } from "lucide-react";

function HabitCard({
  habit,
  onToggle,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  onToggle: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const I = (Icons as any)[habit.icon] ?? Icons.Sparkles;
  const done30 = habit.history.filter((x) => x === 1).length;
  const consistency = Math.round((done30 / habit.history.length) * 100);
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="grid h-12 w-12 place-items-center rounded-xl ring-1 ring-white/5"
            style={{ background: `${habit.color}1f` }}
          >
            <I className="h-5 w-5" style={{ color: habit.color }} />
          </div>
          <div>
            <div className="font-semibold">{habit.name}</div>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-dim">
              <span className="inline-flex items-center gap-1"><Flame className="h-3 w-3 text-xp" /> {habit.streak} días</span>
              <span>·</span>
              <span>mejor: {habit.bestStreak}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1"><Sparkles className="h-3 w-3 text-xp" />+{habit.xpReward} XP</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {onEdit && (
            <button
              onClick={onEdit}
              title="Editar"
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/5 bg-white/[0.02] text-ink-dim hover:border-brand/30 hover:bg-brand/10 hover:text-blue-300"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              title="Eliminar"
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/5 bg-white/[0.02] text-ink-dim hover:border-danger/30 hover:bg-danger/10 hover:text-red-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onToggle}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-xl border transition",
              habit.doneToday
                ? "border-success/40 bg-success/20 text-emerald-300"
                : "border-white/10 bg-white/[0.03] text-ink-dim hover:border-brand/40 hover:text-brand"
            )}
          >
            {habit.doneToday ? <Icons.Check className="h-5 w-5" /> : <Icons.Plus className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5">
        {habit.history.map((v, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm"
            style={{
              height: 22,
              background: v === 1 ? habit.color : "rgba(255,255,255,0.05)",
              boxShadow: v === 1 ? `0 0 6px ${habit.color}88` : undefined,
              opacity: v === 1 ? 1 : 0.5,
            }}
            title={`día -${habit.history.length - 1 - i}`}
          />
        ))}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-dim">
          <span>Consistencia 30 días</span>
          <span>{consistency}%</span>
        </div>
        <ProgressBar value={consistency} color={habit.color} height={5} />
      </div>
    </motion.div>
  );
}

export default function HabitsPage() {
  const { profile, isDemo, refresh, bumpData } = useUser();
  const toast = useToast();
  const confirm = useConfirm();
  const { limits } = useEntitlements();
  const upsell = useProUpsell();
  const [list, setList] = useState<Habit[]>(isDemo ? seed : []);
  const [loading, setLoading] = useState(!isDemo);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listHabits(profile.id);
    setList(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function onToggle(habit: Habit) {
    if (isDemo) {
      setList((cur) =>
        cur.map((h) =>
          h.id === habit.id
            ? { ...h, doneToday: !h.doneToday, streak: h.doneToday ? Math.max(0, h.streak - 1) : h.streak + 1 }
            : h
        )
      );
      return;
    }
    const willBeDone = !habit.doneToday;
    setList((cur) => cur.map((h) => (h.id === habit.id ? { ...h, doneToday: willBeDone } : h)));
    try {
      const isDone = await toggleHabitToday(profile.id, habit.id);
      const result = await awardXp(profile.id, habit.stat, isDone ? habit.xpReward : -habit.xpReward);

      // Streak + quests + UI refresh
      await recomputeStreakAndShields(profile.id);
      await Promise.all([reload(), refresh()]);
      bumpData();

      if (isDone) {
        if (result?.crit) {
          playCritical();
          toast.success(`💥 CRIT! +${result.awarded} XP`, habit.name);
        } else {
          playCheckin();
          const boostNote = result?.boostActive ? " (boost ×2)" : "";
          toast.success(`+${result?.awarded ?? habit.xpReward} XP${boostNote}`, habit.name);
        }
        if (result?.leveledUp) {
          playLevelUp();
          fireConfetti({ count: 110, origin: "center" });
        }
      }

      if (result?.newAchievements?.length) {
        for (const a of result.newAchievements) toast.achievement(a.name);
        fireConfetti({ count: 60, origin: "top" });
      }

      // Refrescar quests
      if (isDone) {
        const { newlyCompleted } = await refreshQuestProgress(profile.id);
        for (const q of newlyCompleted) {
          toast.success(`🎯 Misión completada · +${q.xp} XP`, q.label);
          await awardXp(profile.id, "discipline", q.xp);
        }
        if (newlyCompleted.length) {
          fireConfetti({ count: 70, origin: "bottom" });
          await refresh();
          bumpData();
        }
      }
    } catch {
      setList((cur) => cur.map((h) => (h.id === habit.id ? { ...h, doneToday: habit.doneToday } : h)));
      toast.error("No pudimos guardar el cambio");
    }
  }

  async function onCreate(draft: HabitDraft) {
    if (isDemo) {
      const newHabit: Habit = {
        id: crypto.randomUUID(),
        ...draft,
        xpReward: computeXp(draft.difficulty, draft.effort),
        streak: 0,
        bestStreak: 0,
        history: Array(35).fill(0),
        doneToday: false,
      };
      setList((cur) => [...cur, newHabit]);
      toast.success("Hábito creado", draft.name);
      return;
    }
    try {
      if (editing) {
        await updateHabit(editing.id, draft);
        toast.success("Hábito actualizado", draft.name);
      } else {
        await createHabit(profile.id, draft);
        toast.success("Hábito creado", draft.name);
      }
      await reload();
      bumpData();
      setEditing(null);
    } catch {
      toast.error("No se pudo guardar el hábito");
    }
  }

  async function onDelete(habit: Habit) {
    const ok = await confirm({
      title: `¿Eliminar «${habit.name}»?`,
      description: "Se perderán sus check-ins. Esta acción no se puede deshacer.",
      tone: "danger",
      confirmLabel: "Eliminar",
    });
    if (!ok) return;
    if (isDemo) {
      setList((cur) => cur.filter((h) => h.id !== habit.id));
      toast.info("Hábito eliminado");
      return;
    }
    try {
      await deleteHabit(habit.id);
      await reload();
      bumpData();
      toast.info("Hábito eliminado");
    } catch {
      toast.error("No se pudo eliminar");
    }
  }

  const totalToday = list.length;
  const doneToday = list.filter((h) => h.doneToday).length;
  const totalXp = list.filter((h) => h.doneToday).reduce((a, b) => a + b.xpReward, 0);
  const bestStreak = list.length ? Math.max(...list.map((h) => h.bestStreak)) : 0;
  const currentBest = list.length ? Math.max(...list.map((h) => h.streak)) : 0;

  function openCreate() {
    // Free: límite de 5 hábitos
    if (list.length >= limits.habitsMax) {
      upsell.open("habit_limit");
      return;
    }
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(h: Habit) {
    setEditing(h);
    setModalOpen(true);
  }
  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  if (loading) {
    return (
      <>
        <TopBar title="Hábitos" subtitle="Cargando..." />
        <div className="card animate-pulse p-10" />
      </>
    );
  }

  if (list.length === 0) {
    return (
      <>
        <TopBar title="Hábitos" subtitle="Crea los hábitos que definirán tu carácter" />
        <Card className="p-0">
          <EmptyState
            icon={Flame}
            title="Aún no has creado ningún hábito"
            description="Los hábitos son la base del sistema RPG. Cada check-in suma XP a tu stat correspondiente. Empieza por 2 o 3 que sean importantes y diarios."
            color="#FF2E9F"
            ctaLabel="Crear mi primer hábito"
            onCta={openCreate}
          />
        </Card>
        <HabitFormModal open={modalOpen} onClose={closeModal} onSubmit={onCreate} initial={editing ?? undefined} />
      </>
    );
  }

  const heat = Array.from({ length: 84 }).map((_, i) => {
    const dayIdx = 34 - Math.min(34, i);
    const count = list.reduce((a, h) => a + (h.history[dayIdx] ?? 0), 0);
    const lvl = Math.min(4, count) as 0 | 1 | 2 | 3 | 4;
    return { date: `d-${i}`, level: lvl };
  });

  return (
    <>
      <TopBar title="Hábitos" subtitle={`${doneToday}/${totalToday} hoy · +${totalXp} XP`} />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Hoy", value: `${doneToday}/${totalToday}`, color: "#3B82F6", icon: <Icons.CheckCircle2 className="h-5 w-5" /> },
          { label: "Racha activa", value: `${currentBest}`, color: "#F59E0B", icon: <Flame className="h-5 w-5" /> },
          { label: "Mejor racha", value: `${bestStreak}`, color: "#10B981", icon: <Trophy className="h-5 w-5" /> },
          { label: "XP por hábitos", value: `${list.reduce((a, b) => a + b.xpReward, 0)}/día`, color: "#A855F7", icon: <Sparkles className="h-5 w-5" /> },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3 p-4">
            <div
              className="grid h-10 w-10 place-items-center rounded-xl ring-1 ring-white/5"
              style={{ background: `${s.color}1f`, color: s.color }}
            >
              {s.icon}
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-ink-dim">{s.label}</div>
              <div className="text-lg font-bold tabular-nums">{s.value}</div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink-muted">Tus hábitos</h2>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Nuevo hábito
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {list.map((h) => (
          <HabitCard
            key={h.id}
            habit={h}
            onToggle={() => onToggle(h)}
            onEdit={isDemo ? undefined : () => openEdit(h)}
            onDelete={isDemo ? undefined : () => onDelete(h)}
          />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold">Calendario mensual</h3>
            <p className="text-[11px] text-ink-dim">Color = nº de hábitos completados ese día</p>
          </div>
          <MonthCalendar habits={list} />
        </div>
        <div className="card p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold">Heatmap 12 semanas</h3>
            <p className="text-[11px] text-ink-dim">Vista compacta del último trimestre</p>
          </div>
          <Heatmap cells={heat as any} cols={12} rows={7} />
        </div>
      </div>

      <HabitFormModal open={modalOpen} onClose={closeModal} onSubmit={onCreate} initial={editing ?? undefined} />
    </>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { WorkoutFormModal, type WorkoutDraft } from "@/components/fitness/WorkoutFormModal";
import { BodyMetricFormModal, type BodyMetricDraft } from "@/components/fitness/BodyMetricFormModal";
import { workouts as demoWorkouts, bodyMetrics as demoBody, prs as demoPrs } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { useConfirm } from "@/contexts/ConfirmProvider";
import { createBodyMetric, createWorkout, deleteWorkout, listBodyMetrics, listWorkouts } from "@/services/fitness";
import { awardXp } from "@/services/xp";
import { refreshQuestProgress } from "@/services/quests";
import { fireConfetti } from "@/lib/confetti";
import { playCheckin, playLevelUp } from "@/lib/sounds";
import type { BodyMetric, Workout } from "@/types";
import { Dumbbell, Flame, Trash2, Trophy, TrendingUp, Plus, Zap, History } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/Button";

export default function FitnessPage() {
  const { profile, isDemo, refresh, bumpData, dataVersion } = useUser();
  const toast = useToast();
  const confirm = useConfirm();
  const [workouts, setWorkouts] = useState<Workout[]>(isDemo ? demoWorkouts : []);
  const [body, setBody] = useState<BodyMetric[]>(isDemo ? demoBody : []);
  const [loading, setLoading] = useState(!isDemo);
  const [wkModal, setWkModal] = useState(false);
  const [bmModal, setBmModal] = useState(false);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const [w, b] = await Promise.all([listWorkouts(profile.id), listBodyMetrics(profile.id)]);
    setWorkouts(w);
    setBody(b);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  async function onCreateWorkout(d: WorkoutDraft) {
    if (isDemo) {
      setWorkouts((cur) => [...cur, { id: crypto.randomUUID(), ...d }]);
      toast.success(`Entrenamiento registrado · +${d.minutes} XP`);
      return;
    }
    try {
      await createWorkout(profile.id, d);
      const result = await awardXp(profile.id, "strength", d.minutes);
      await Promise.all([reload(), refresh()]);
      bumpData();
      playCheckin();
      const boost = result?.boostActive ? " (boost ×2)" : "";
      const critTag = result?.crit ? "💥 CRIT! " : "";
      toast.success(`${critTag}+${result?.awarded ?? d.minutes} XP a Fuerza${boost}`, d.type);
      if (result?.leveledUp) {
        playLevelUp();
        fireConfetti({ count: 110, origin: "center" });
      }
      if (result?.newAchievements?.length) {
        for (const a of result.newAchievements) toast.achievement(a.name);
        fireConfetti({ count: 60, origin: "top" });
      }
      const { newlyCompleted } = await refreshQuestProgress(profile.id);
      for (const q of newlyCompleted) {
        toast.success(`🎯 Misión completada · +${q.xp} XP`, q.label);
        await awardXp(profile.id, "discipline", q.xp);
      }
      if (newlyCompleted.length) fireConfetti({ count: 70, origin: "bottom" });
    } catch {
      toast.error("No se pudo registrar el entrenamiento");
    }
  }

  async function onCreateBody(d: BodyMetricDraft) {
    if (isDemo) {
      setBody((cur) => [...cur, d]);
      toast.success("Peso registrado");
      return;
    }
    try {
      await createBodyMetric(profile.id, d);
      await awardXp(profile.id, "health", 10);
      await Promise.all([reload(), refresh()]);
      bumpData();
      toast.success(`Peso registrado · +10 XP Salud`, `${d.weightKg.toFixed(1)} kg`);
    } catch {
      toast.error("No se pudo guardar el peso");
    }
  }

  async function onDeleteWorkout(w: Workout) {
    const ok = await confirm({
      title: `¿Eliminar entrenamiento «${w.type}»?`,
      tone: "danger",
      confirmLabel: "Eliminar",
    });
    if (!ok) return;
    if (isDemo) {
      setWorkouts((cur) => cur.filter((x) => x.id !== w.id));
      toast.info("Entrenamiento eliminado");
      return;
    }
    try {
      await deleteWorkout(w.id);
      await reload();
      bumpData();
      toast.info("Entrenamiento eliminado");
    } catch {
      toast.error("No se pudo eliminar");
    }
  }

  if (loading) {
    return (
      <>
        <TopBar title="Fitness" subtitle="Cargando..." />
        <div className="card animate-pulse p-10" />
      </>
    );
  }

  if (workouts.length === 0 && body.length === 0) {
    return (
      <>
        <TopBar title="Fitness" subtitle="Entrenamientos, PRs y composición corporal" />
        <Card className="p-0">
          <EmptyState
            icon={Dumbbell}
            title="Sin entrenamientos registrados"
            description="Cada minuto de entrenamiento sube tu stat de Fuerza. Registra tu primera sesión."
            color="#FF2E9F"
            ctaLabel="Registrar entrenamiento"
            onCta={() => setWkModal(true)}
          />
        </Card>
        <WorkoutFormModal open={wkModal} onClose={() => setWkModal(false)} onSubmit={onCreateWorkout} />
      </>
    );
  }

  const wkData = workouts.map((w) => ({ day: w.date.slice(5), min: w.minutes, cal: w.calories }));
  const bm = body.map((b) => ({ date: b.date.slice(5), kg: +b.weightKg.toFixed(1) }));

  const total7d = workouts.slice(-7).reduce((a, b) => a + b.minutes, 0);
  const cal7d = workouts.slice(-7).reduce((a, b) => a + b.calories, 0);
  const lastWeight = body.length > 0 ? body[body.length - 1].weightKg : null;
  const allPrs = workouts.flatMap((w) => w.prs ?? []);
  const prsList = isDemo ? demoPrs : allPrs.map((label, i) => ({ lift: label, value: 0, unit: "", trend: 0, i }));

  return (
    <>
      <TopBar title="Fitness" subtitle={`${workouts.length} sesiones · PRs y composición corporal`} />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-magenta/15 text-magenta ring-1 ring-magenta/30"><Dumbbell className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">7 días</div>
            <div className="text-lg font-bold tabular-nums">{total7d} min</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-xp/15 text-xp ring-1 ring-xp/30"><Flame className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Calorías 7d</div>
            <div className="text-lg font-bold tabular-nums">{cal7d.toLocaleString("es-ES")}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand ring-1 ring-brand/30"><TrendingUp className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Peso actual</div>
            <div className="text-lg font-bold tabular-nums">{lastWeight ? `${lastWeight.toFixed(1)} kg` : "—"}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-success/15 text-success ring-1 ring-success/30"><Trophy className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">PRs activos</div>
            <div className="text-lg font-bold tabular-nums">{prsList.length}</div>
          </div>
        </Card>
      </div>

      <div className="mb-4 flex items-center justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={() => setBmModal(true)}>
          <Plus className="h-4 w-4" /> Registrar peso
        </Button>
        <Button size="sm" onClick={() => setWkModal(true)}>
          <Plus className="h-4 w-4" /> Entrenamiento
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {bm.length > 0 && (
          <Card className="col-span-12 lg:col-span-7">
            <div className="mb-3">
              <h3 className="text-sm font-semibold">Composición corporal</h3>
              <p className="text-[11px] text-ink-dim">Peso · últimas mediciones</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={bm} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="bm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={10} />
                  <YAxis stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={10} width={32} domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{ background: "rgba(17,24,39,0.95)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 12, color: "#F9FAFB" }}
                    formatter={(v: number) => [`${v} kg`, "peso"]}
                  />
                  <Area type="monotone" dataKey="kg" stroke="#10B981" strokeWidth={2} fill="url(#bm)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {prsList.length > 0 && (
          <Card className={bm.length > 0 ? "col-span-12 lg:col-span-5" : "col-span-12"}>
            <h3 className="mb-3 text-sm font-semibold">PRs personales</h3>
            <div className="space-y-2">
              {prsList.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-magenta/15 text-magenta ring-1 ring-magenta/30">
                      <Dumbbell className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{p.lift}</div>
                      {p.trend > 0 && (
                        <div className="text-[11px] text-ink-dim">+{p.trend}{p.unit === "kg" ? " kg" : ""} este mes</div>
                      )}
                    </div>
                  </div>
                  {p.value > 0 && (
                    <div className="text-right">
                      <div className="text-base font-bold tabular-nums">{p.value} <span className="text-xs text-ink-dim">{p.unit}</span></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {workouts.length > 0 && (
          <Card className="col-span-12">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Volumen de entrenamiento (min)</h3>
              <div className="flex items-center gap-1 text-[11px] text-ink-dim"><Zap className="h-3 w-3 text-xp" /> Cada minuto suma a Fuerza</div>
            </div>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={wkData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF2E9F" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#FF2E9F" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={10} />
                  <YAxis stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={10} width={28} />
                  <Tooltip
                    contentStyle={{ background: "rgba(17,24,39,0.95)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 12, color: "#F9FAFB" }}
                    formatter={(v: number) => [`${v} min`, "sesión"]}
                  />
                  <Area type="monotone" dataKey="min" stroke="#FF2E9F" strokeWidth={2} fill="url(#wk)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {workouts.length > 0 && (
          <Card className="col-span-12">
            <div className="mb-3 flex items-center gap-2">
              <History className="h-4 w-4 text-ink-muted" />
              <h3 className="text-sm font-semibold">Últimos entrenamientos</h3>
              <span className="text-[11px] text-ink-dim">· {workouts.length} en total</span>
            </div>
            <div className="space-y-1.5">
              {[...workouts].reverse().slice(0, 10).map((w) => (
                <div
                  key={w.id}
                  className="group flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-magenta/15 text-magenta ring-1 ring-magenta/30">
                      <Dumbbell className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{w.type}</div>
                      <div className="text-[11px] text-ink-dim">
                        {new Date(w.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
                        {" · "}{w.minutes} min · {w.calories} kcal
                        {w.prs && w.prs.length > 0 && (
                          <span className="ml-1 inline-flex items-center gap-0.5 text-amber-300">
                            <Trophy className="h-3 w-3" /> PR
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {!isDemo && (
                    <button
                      onClick={() => onDeleteWorkout(w)}
                      className="grid h-7 w-7 place-items-center rounded-md text-ink-dim opacity-0 transition group-hover:opacity-100 hover:bg-danger/10 hover:text-red-300"
                      title="Eliminar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <WorkoutFormModal open={wkModal} onClose={() => setWkModal(false)} onSubmit={onCreateWorkout} />
      <BodyMetricFormModal open={bmModal} onClose={() => setBmModal(false)} onSubmit={onCreateBody} />
    </>
  );
}

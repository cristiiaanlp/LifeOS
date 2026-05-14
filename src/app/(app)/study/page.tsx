"use client";

import { useCallback, useEffect, useState } from "react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { StudyFormModal, type StudyDraft } from "@/components/study/StudyFormModal";
import { PomodoroModal } from "@/components/study/PomodoroModal";
import { studySessions, subjects as demoSubjects, monthlyHeatmap } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { createStudySession, listStudySessions } from "@/services/study";
import { awardXp } from "@/services/xp";
import { refreshQuestProgress } from "@/services/quests";
import { fireConfetti } from "@/lib/confetti";
import { playCheckin, playLevelUp } from "@/lib/sounds";
import type { StudySession } from "@/types";
import { BookOpen, Clock, Flame, GraduationCap, Sparkles, Timer, Play, Plus } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Button } from "@/components/ui/Button";
import { Heatmap } from "@/components/ui/Heatmap";

const SUBJECT_COLORS = ["#A855F7", "#06B6D4", "#22F1B5", "#FBBF24", "#FB7185", "#10B981"];

function totalMinByDay(sessions: StudySession[]) {
  const map = new Map<string, number>();
  for (const s of sessions) {
    map.set(s.date, (map.get(s.date) ?? 0) + s.minutes);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, minutes]) => ({
      date,
      day: new Date(date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" }),
      h: +(minutes / 60).toFixed(1),
    }));
}

function subjectAggregates(sessions: StudySession[]) {
  const map = new Map<string, number>();
  for (const s of sessions) {
    map.set(s.subject, (map.get(s.subject) ?? 0) + s.minutes);
  }
  return Array.from(map.entries()).map(([name, mins], i) => ({
    name,
    weekHours: +(mins / 60).toFixed(1),
    color: SUBJECT_COLORS[i % SUBJECT_COLORS.length],
  }));
}

export default function StudyPage() {
  const { profile, isDemo, refresh, bumpData, dataVersion } = useUser();
  const toast = useToast();
  const [sessions, setSessions] = useState<StudySession[]>(isDemo ? studySessions : []);
  const [loading, setLoading] = useState(!isDemo);
  const [modalOpen, setModalOpen] = useState(false);
  const [pomoOpen, setPomoOpen] = useState(false);

  const reload = useCallback(async () => {
    if (isDemo) return;
    const data = await listStudySessions(profile.id);
    setSessions(data);
    setLoading(false);
  }, [isDemo, profile.id]);

  useEffect(() => {
    reload();
  }, [reload, dataVersion]);

  async function onCreate(d: StudyDraft) {
    if (isDemo) {
      setSessions((cur) => [...cur, { id: crypto.randomUUID(), ...d }]);
      toast.success(`Sesión registrada · +${d.minutes} XP`, d.subject);
      return;
    }
    try {
      await createStudySession(profile.id, d);
      const result = await awardXp(profile.id, "intelligence", d.minutes);
      await Promise.all([reload(), refresh()]);
      bumpData();
      playCheckin();
      const boost = result?.boostActive ? " (boost ×2)" : "";
      const critTag = result?.crit ? "💥 CRIT! " : "";
      toast.success(`${critTag}+${result?.awarded ?? d.minutes} XP a Inteligencia${boost}`, d.subject);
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
      toast.error("No se pudo registrar la sesión");
    }
  }

  async function onPomodoroFinish(subject: string, minutes: number) {
    await onCreate({ subject, minutes, date: new Date().toISOString().slice(0, 10) });
  }

  if (loading) {
    return (
      <>
        <TopBar title="Estudio" subtitle="Cargando..." />
        <div className="card animate-pulse p-10" />
      </>
    );
  }

  if (sessions.length === 0) {
    return (
      <>
        <TopBar title="Estudio" subtitle="Sesiones, materias y constancia" />
        <Card className="p-0">
          <EmptyState
            icon={BookOpen}
            title="Sin sesiones de estudio"
            description="Cada sesión que registres suma XP a Inteligencia. Empieza con un Pomodoro de 25 min."
            color="#A855F7"
            ctaLabel="Registrar sesión"
            onCta={() => setModalOpen(true)}
          />
        </Card>
        <StudyFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={onCreate} />
        <PomodoroModal open={pomoOpen} onClose={() => setPomoOpen(false)} onFinish={onPomodoroFinish} />
      </>
    );
  }

  const allSeries = totalMinByDay(sessions);
  const series = allSeries.slice(-14);
  const total7d = allSeries.slice(-7).reduce((a, b) => a + b.h, 0);
  const total30d = allSeries.slice(-30).reduce((a, b) => a + b.h, 0);
  const subjectsList = isDemo ? demoSubjects : subjectAggregates(sessions);
  const totalXp = sessions.reduce((a, s) => a + s.minutes, 0);

  return (
    <>
      <TopBar title="Estudio" subtitle="Tus sesiones, materias y constancia" />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet/15 text-violet ring-1 ring-violet/30"><Clock className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Esta semana</div>
            <div className="text-lg font-bold tabular-nums">{total7d.toFixed(1)} h</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand ring-1 ring-brand/30"><GraduationCap className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">30 días</div>
            <div className="text-lg font-bold tabular-nums">{total30d.toFixed(0)} h</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-xp/15 text-xp ring-1 ring-xp/30"><Flame className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">Sesiones</div>
            <div className="text-lg font-bold tabular-nums">{sessions.length}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-success/15 text-success ring-1 ring-success/30"><Sparkles className="h-5 w-5" /></div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-dim">XP estudio</div>
            <div className="text-lg font-bold tabular-nums">+{totalXp.toLocaleString("es-ES")}</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Horas estudiadas · últimos 14 días</h3>
                <p className="text-[11px] text-ink-dim">Promedio diario: {(total30d / 30).toFixed(1)} h</p>
              </div>
              <Button size="sm" onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Nueva sesión</Button>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={10} />
                  <YAxis stroke="#9CA3AF" tickLine={false} axisLine={false} fontSize={10} width={28} />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{ background: "rgba(17,24,39,0.95)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 12, color: "#F9FAFB" }}
                    formatter={(v: number) => [`${v} h`, "estudio"]}
                  />
                  <Bar dataKey="h" radius={[6, 6, 0, 0]}>
                    {series.map((d, i) => (
                      <Cell key={i} fill={d.h > 1.5 ? "#A855F7" : d.h > 0 ? "#7C3AED" : "rgba(255,255,255,0.08)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {isDemo && (
            <Card>
              <div className="mb-3">
                <h3 className="text-sm font-semibold">Heatmap de estudio · 3 meses</h3>
                <p className="text-[11px] text-ink-dim">Mayor intensidad = más minutos estudiados</p>
              </div>
              <Heatmap cells={monthlyHeatmap as any} />
            </Card>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <Card>
            <h3 className="mb-3 text-sm font-semibold">Materias</h3>
            <div className="space-y-3">
              {subjectsList.map((s) => (
                <div key={s.name}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                      <span className="text-ink">{s.name}</span>
                    </div>
                    <span className="text-ink-dim tabular-nums">{s.weekHours} h</span>
                  </div>
                  <ProgressBar value={s.weekHours} max={Math.max(10, s.weekHours)} color={s.color} height={5} />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold">Sesión rápida</h3>
            <div className="rounded-xl border border-violet/30 bg-violet/10 p-3 text-sm">
              <div className="flex items-center gap-2 text-violet-200">
                <Timer className="h-4 w-4" /> Pomodoro
              </div>
              <div className="mt-1 text-xs text-ink-dim">15 / 25 / 45 / 60 min · cronómetro en vivo</div>
              <Button size="sm" className="mt-3 w-full" onClick={() => setPomoOpen(true)}>
                <Play className="h-4 w-4" /> Iniciar Pomodoro
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <StudyFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={onCreate} />
      <PomodoroModal open={pomoOpen} onClose={() => setPomoOpen(false)} onFinish={onPomodoroFinish} />
    </>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { TopBar } from "@/components/nav/TopBar";
import { Card } from "@/components/ui/Card";
import { achievements as demoCatalog } from "@/lib/mock-data";
import { useUser } from "@/contexts/UserProvider";
import { useToast } from "@/contexts/ToastProvider";
import { XPBar } from "@/components/ui/XPBar";
import { StatRing } from "@/components/ui/StatRing";
import { SettingsModal } from "@/components/profile/SettingsModal";
import { StatsRadar } from "@/components/profile/StatsRadar";
import { updateProfile } from "@/services/profile";
import { listAchievementsForUser } from "@/services/achievements";
import { activateXpBoost } from "@/services/xp";
import { fireConfetti } from "@/lib/confetti";
import { playGoal } from "@/lib/sounds";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useProUpsell } from "@/contexts/ProUpsellProvider";
import * as Icons from "lucide-react";
import { Crown, Flame, LogOut, Settings, Shield, Sparkles, Zap } from "lucide-react";
import { TITLE_THRESHOLDS } from "@/lib/xp";
import { cn, fmtNumber } from "@/lib/utils";

type AchShown = {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  unlocked: boolean;
};

export default function ProfilePage() {
  const { profile: user, stats, signOut, refresh, isDemo, dataVersion } = useUser();
  const toast = useToast();
  const { limits, isPro } = useEntitlements();
  const upsell = useProUpsell();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [achievementsShown, setAchievementsShown] = useState<AchShown[]>(
    isDemo
      ? demoCatalog.map((a) => ({
          id: a.id, name: a.name, description: a.description, icon: a.icon,
          rarity: a.rarity, unlocked: a.unlocked,
        }))
      : []
  );

  const reloadAchievements = useCallback(async () => {
    if (isDemo) return;
    const data = await listAchievementsForUser(user.id);
    setAchievementsShown(
      data.map((a) => ({
        id: a.id, name: a.name, description: a.description, icon: a.icon,
        rarity: a.rarity, unlocked: a.unlocked,
      }))
    );
  }, [isDemo, user.id]);

  useEffect(() => {
    reloadAchievements();
  }, [reloadAchievements, dataVersion]);

  async function onSaveSettings(input: { name: string; handle: string }) {
    if (isDemo) {
      toast.info("En modo demo no se guarda");
      return;
    }
    try {
      await updateProfile(user.id, input);
      await refresh();
      toast.success("Perfil actualizado");
    } catch {
      toast.error("No se pudo actualizar el perfil");
    }
  }

  const boostActive = !!user.xpBoostUntil && new Date(user.xpBoostUntil) > new Date();

  async function activateBoost() {
    if (isDemo) {
      toast.info("En modo demo no se activan power-ups");
      return;
    }
    if (!limits.xpBoost) {
      upsell.open("xp_boost");
      return;
    }
    if (boostActive) {
      toast.info("Ya tienes un boost activo");
      return;
    }
    if (user.level < 3) {
      toast.error("Necesitas nivel 3 para activar XP Boost");
      return;
    }
    try {
      await activateXpBoost(user.id, 24);
      await refresh();
      playGoal();
      fireConfetti({ count: 100, origin: "center" });
      toast.success("⚡ XP Boost activado", "×2 en todas las acciones durante 24h");
    } catch {
      toast.error("No se pudo activar el boost");
    }
  }

  function fmtBoostRemaining(until: string) {
    const ms = new Date(until).getTime() - Date.now();
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
  }
  return (
    <>
      <TopBar title="Perfil" subtitle="Tu personaje" />

      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-brand/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 -bottom-20 h-48 w-48 rounded-full bg-magenta/25 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 top-1/3 h-40 w-40 rounded-full bg-aurora/15 blur-3xl" />

        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <div
              className={cn(
                "grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-brand via-violet to-magenta text-4xl font-extrabold shadow-glow",
                isPro && "ring-2 ring-xp/60 shadow-glow-xp"
              )}
            >
              {user.name[0]}
            </div>
            <span className="absolute -bottom-2 -right-2 rounded-full border border-xp/40 bg-xp/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
              Nv {user.level}
            </span>
            {isPro && (
              <span className="absolute -top-1 -right-1 grid h-7 w-7 place-items-center rounded-full border border-xp/50 bg-xp/20 text-xp shadow-glow-xp" title="LifeOS Pro">
                <Crown className="h-3.5 w-3.5" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="chip"><Crown className="h-3.5 w-3.5 text-xp" /> {user.title}</span>
              <span className="chip"><Flame className="h-3.5 w-3.5 text-xp" /> {user.streak} días</span>
              <span className="chip"><Sparkles className="h-3.5 w-3.5 text-brand" /> {fmtNumber(user.xp)} XP</span>
            </div>
            <div className="mt-4">
              <XPBar level={user.level} into={user.xpIntoLevel} need={user.xpForNextLevel} />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button onClick={() => setSettingsOpen(true)} className="btn-ghost">
              <Settings className="h-4 w-4" /> Ajustes
            </button>
            <button
              onClick={signOut}
              className="btn bg-danger/10 text-red-300 hover:bg-danger/20 border-danger/30"
            >
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </button>
          </div>
        </div>
      </Card>

      {/* Power-ups */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="flex items-center gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-cyan/15 ring-1 ring-cyan/30">
            <Shield className="h-5 w-5 text-cyan" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">Escudos de racha</div>
            <p className="text-[11px] text-ink-dim">
              Se ganan cada 7 días de racha. Te salvan automáticamente un día perdido.
            </p>
            <div className="mt-2 flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <Shield
                  key={i}
                  className={cn(
                    "h-5 w-5 transition",
                    i < user.streakShields ? "text-cyan" : "text-white/10"
                  )}
                  style={{
                    filter: i < user.streakShields ? "drop-shadow(0 0 6px #22D3EE88)" : undefined,
                  }}
                />
              ))}
              <span className="ml-2 text-xs tabular-nums text-ink-dim">
                {user.streakShields}/3
              </span>
            </div>
          </div>
        </Card>

        <Card
          className={cn(
            "flex items-center gap-4",
            boostActive && "ring-1 ring-xp/40 shadow-glow-xp"
          )}
        >
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-xp/15 ring-1 ring-xp/30">
            <Zap className="h-5 w-5 text-xp" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">XP Boost</div>
            <p className="text-[11px] text-ink-dim">
              Multiplica ×2 todo el XP durante 24h. Desbloquea a nivel 3.
            </p>
            {boostActive && user.xpBoostUntil && (
              <div className="mt-1 text-[11px] text-amber-300">
                Activo · {fmtBoostRemaining(user.xpBoostUntil)} restantes
              </div>
            )}
          </div>
          <button
            onClick={activateBoost}
            disabled={boostActive || user.level < 3}
            className={cn(
              "btn-primary shrink-0 text-xs",
              (boostActive || user.level < 3) && "opacity-50 cursor-not-allowed"
            )}
          >
            <Zap className="h-3.5 w-3.5" />
            {boostActive ? "Activo" : "Activar"}
          </button>
        </Card>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profile={user}
        onSave={onSaveSettings}
        onSignOut={signOut}
      />

      <div className="mt-4 grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Atributos</h3>
            <span className="text-[11px] text-ink-dim">RPG · radar de tus 6 stats</span>
          </div>
          <StatsRadar stats={stats} />
          <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-6">
            {stats.map((s) => (
              <StatRing key={s.key} value={s.value} color={s.color} label={s.label} sub="ATR" />
            ))}
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-4">
          <h3 className="mb-3 text-sm font-semibold">Carrera de títulos</h3>
          <ul className="space-y-2">
            {TITLE_THRESHOLDS.map((t) => {
              const unlocked = user.level >= t.minLevel;
              return (
                <li
                  key={t.title}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm",
                    unlocked ? "border-xp/30 bg-xp/10 text-amber-200" : "border-white/5 bg-white/[0.02] text-ink-dim"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Crown className={cn("h-4 w-4", unlocked ? "text-xp" : "text-white/20")} />
                    {t.title}
                  </span>
                  <span className="text-[11px]">Nv {t.minLevel}</span>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="col-span-12">
          <h3 className="mb-3 text-sm font-semibold">Logros</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {achievementsShown.map((a) => {
              const I = (Icons as any)[a.icon] ?? Icons.Trophy;
              return (
                <div
                  key={a.id}
                  className={cn(
                    "rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center",
                    !a.unlocked && "opacity-50 grayscale"
                  )}
                >
                  <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-xp/20 to-transparent ring-1 ring-xp/30">
                    <I className="h-6 w-6 text-xp" />
                  </div>
                  <div className="text-sm font-semibold">{a.name}</div>
                  <div className="mt-1 text-[11px] text-ink-dim">{a.description}</div>
                  <div className="mt-2 text-[10px] uppercase tracking-wider text-xp/80">{a.rarity}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}

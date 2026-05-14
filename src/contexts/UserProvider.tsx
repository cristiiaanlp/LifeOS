"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { user as demoUser, stats as demoStats } from "@/lib/mock-data";
import { titleForLevel, xpProgress } from "@/lib/xp";
import type { Stat, StatKey, UserProfile } from "@/types";
import { useToast } from "./ToastProvider";

type Ctx = {
  profile: UserProfile;
  stats: Stat[];
  isDemo: boolean;
  isLoading: boolean;
  dataVersion: number;
  refresh: () => Promise<void>;
  bumpData: () => void;
  signOut: () => Promise<void>;
};

const UserContext = createContext<Ctx | null>(null);

const STAT_META: Record<StatKey, { label: string; color: string }> = {
  discipline:   { label: "Disciplina",    color: "#06B6D4" },
  strength:     { label: "Fuerza",        color: "#FB7185" },
  intelligence: { label: "Inteligencia",  color: "#A855F7" },
  health:       { label: "Salud",         color: "#22F1B5" },
  finance:      { label: "Finanzas",      color: "#FBBF24" },
  productivity: { label: "Productividad", color: "#10B981" },
};

const STAT_ORDER: StatKey[] = [
  "discipline",
  "strength",
  "intelligence",
  "health",
  "finance",
  "productivity",
];

function zeroStats(): Stat[] {
  return STAT_ORDER.map((k) => ({
    key: k,
    label: STAT_META[k].label,
    color: STAT_META[k].color,
    value: 0,
    xp: 0,
  }));
}

function zeroProfile(name = "Tú", handle = "@tu"): UserProfile {
  const { into, need } = xpProgress(0);
  return {
    id: "anon",
    name,
    handle,
    title: titleForLevel(0),
    level: 0,
    xp: 0,
    xpIntoLevel: into,
    xpForNextLevel: need,
    streak: 0,
    streakShields: 0,
    isPro: false,
    joinedAt: new Date().toISOString(),
  };
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function daysAgoISO(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function computeStreakFromDates(dates: string[]): number {
  const set = new Set(dates);
  let i = 0;
  if (!set.has(todayISO()) && set.has(daysAgoISO(1))) i = 1;
  let streak = 0;
  while (set.has(daysAgoISO(i))) {
    streak++;
    i++;
  }
  return streak;
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const sb = useMemo(() => getSupabaseBrowser(), []);
  const router = useRouter();
  const toast = useToast();
  const isDemo = !sb;
  const mountedRef = useRef(true);
  const prevLevelRef = useRef<number | null>(null);

  const [profile, setProfile] = useState<UserProfile>(isDemo ? demoUser : zeroProfile());
  const [stats, setStats] = useState<Stat[]>(isDemo ? demoStats : zeroStats());
  const [isLoading, setIsLoading] = useState<boolean>(!isDemo);
  const [dataVersion, setDataVersion] = useState(0);

  const bumpData = useCallback(() => {
    setDataVersion((v) => v + 1);
  }, []);

  const load = useCallback(async () => {
    if (!sb) return;
    const {
      data: { user: auth },
    } = await sb.auth.getUser();

    if (!auth) {
      if (mountedRef.current) {
        setProfile(zeroProfile());
        setStats(zeroStats());
        setIsLoading(false);
      }
      return;
    }

    const [{ data: p }, { data: us }, { data: logs }] = await Promise.all([
      sb.from("profiles").select("*").eq("id", auth.id).maybeSingle(),
      sb.from("user_stats").select("*").eq("user_id", auth.id),
      sb.from("habit_logs").select("done_on").eq("user_id", auth.id).gte("done_on", daysAgoISO(120)),
    ]);

    if (!mountedRef.current) return;

    const name =
      p?.name ??
      (auth.user_metadata?.name as string | undefined) ??
      auth.email?.split("@")[0] ??
      "Usuario";

    const level = p?.level ?? 0;
    const xp = p?.xp ?? 0;
    const { into, need } = xpProgress(xp);

    const streak = computeStreakFromDates((logs ?? []).map((l: { done_on: string }) => l.done_on));

    if (prevLevelRef.current !== null && level > prevLevelRef.current) {
      toast.levelUp(level);
    }
    prevLevelRef.current = level;

    setProfile({
      id: auth.id,
      name,
      handle: p?.handle ?? "@" + (auth.email?.split("@")[0] ?? "usuario"),
      avatarUrl: p?.avatar_url ?? undefined,
      title: p?.title ?? titleForLevel(level),
      level,
      xp,
      xpIntoLevel: into,
      xpForNextLevel: need,
      streak,
      streakShields: p?.streak_shields ?? 0,
      xpBoostUntil: p?.xp_boost_until ?? undefined,
      isPro: !!p?.is_pro && (!p?.pro_until || new Date(p.pro_until) > new Date()),
      proUntil: p?.pro_until ?? undefined,
      theme: p?.theme ?? "default",
      joinedAt: p?.joined_at ?? new Date().toISOString(),
    });

    const merged = STAT_ORDER.map((k) => {
      const row = us?.find((r: { stat_key: string }) => r.stat_key === k);
      return {
        key: k,
        label: STAT_META[k].label,
        color: STAT_META[k].color,
        value: row?.value ?? 0,
        xp: row?.xp ?? 0,
      };
    });
    setStats(merged);

    setIsLoading(false);
  }, [sb, toast]);

  useEffect(() => {
    mountedRef.current = true;
    if (!sb) return;

    load();
    const { data: sub } = sb.auth.onAuthStateChange(() => {
      prevLevelRef.current = null;
      load();
    });

    return () => {
      mountedRef.current = false;
      sub.subscription.unsubscribe();
    };
  }, [sb, load]);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const signOut = useCallback(async () => {
    if (sb) await sb.auth.signOut();
    router.push("/login");
    router.refresh();
  }, [sb, router]);

  return (
    <UserContext.Provider
      value={{ profile, stats, isDemo, isLoading, dataVersion, refresh, bumpData, signOut }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser debe usarse dentro de <UserProvider>");
  return ctx;
}

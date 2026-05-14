"use client";

import { useMemo } from "react";
import { useUser } from "@/contexts/UserProvider";
import { PLANS, type PlanLimits, type PlanKey } from "@/lib/entitlements";

export function useEntitlements(): {
  plan: PlanKey;
  isPro: boolean;
  limits: PlanLimits;
  proUntil?: string;
} {
  const { profile } = useUser();
  return useMemo(() => {
    const active =
      !!profile.isPro && (!profile.proUntil || new Date(profile.proUntil) > new Date());
    const plan: PlanKey = active ? "pro" : "free";
    return {
      plan,
      isPro: active,
      limits: PLANS[plan],
      proUntil: profile.proUntil,
    };
  }, [profile.isPro, profile.proUntil]);
}

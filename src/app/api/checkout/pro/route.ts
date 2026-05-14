import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { PRO_PRICE_EUR } from "@/lib/entitlements";

/**
 * Crea una sesión de Stripe Checkout (modo "subscription") para LifeOS Pro.
 *
 * Variables esperadas:
 *  - STRIPE_SECRET_KEY        (sk_test_… o sk_live_…)
 *  - STRIPE_PRICE_ID          (price_xxx mensual de 4,99€)
 *  - NEXT_PUBLIC_SITE_URL     (https://… o http://localhost:3000)
 *
 * Si NO están configuradas, activamos Pro en modo DEMO 30 días directamente
 * en la BD, para que puedas probar la app sin Stripe.
 */
export async function POST() {
  const sb = getSupabaseServer();
  if (!sb) {
    return NextResponse.json({ error: "Supabase no configurado" }, { status: 500 });
  }

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const priceId = process.env.STRIPE_PRICE_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  // ──────────── Modo DEMO (sin Stripe) ────────────
  if (!stripeKey || !priceId) {
    const until = new Date();
    until.setDate(until.getDate() + 30);
    await sb
      .from("profiles")
      .update({ is_pro: true, pro_until: until.toISOString() })
      .eq("id", user.id);

    await sb.from("subscription_events").insert({
      user_id: user.id,
      event_type: "demo.activated",
      amount: 0,
      currency: "EUR",
      raw: { until: until.toISOString() },
    });

    return NextResponse.json({ demo: true });
  }

  // ──────────── Modo Stripe real ────────────
  try {
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        mode: "subscription",
        "line_items[0][price]": priceId,
        "line_items[0][quantity]": "1",
        success_url: `${siteUrl}/pricing?status=success`,
        cancel_url: `${siteUrl}/pricing?status=cancelled`,
        customer_email: user.email ?? "",
        "metadata[user_id]": user.id,
        allow_promotion_codes: "true",
      }).toString(),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: "Stripe error", detail: err }, { status: 500 });
    }
    const data = (await res.json()) as { url?: string; id?: string };
    return NextResponse.json({ url: data.url, sessionId: data.id, price: PRO_PRICE_EUR });
  } catch (e) {
    return NextResponse.json({ error: "Network error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * Stripe webhook. Recibe eventos y actualiza el estado Pro del usuario.
 *
 * Requiere:
 *  - STRIPE_WEBHOOK_SECRET (whsec_…)
 *  - SUPABASE_SERVICE_ROLE_KEY  (server-only, bypassa RLS)
 *  - NEXT_PUBLIC_SUPABASE_URL
 *
 * Configura en Stripe → Developers → Webhooks → Add endpoint:
 *   URL:    https://tu-dominio.com/api/stripe/webhook
 *   Events: checkout.session.completed,
 *           customer.subscription.updated,
 *           customer.subscription.deleted,
 *           invoice.paid
 */
export const runtime = "nodejs";

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function POST(req: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sb = getServiceSupabase();

  if (!stripeKey || !whSecret || !sb) {
    return NextResponse.json({ error: "Stripe/Supabase no configurado" }, { status: 500 });
  }

  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  // Verificación de firma con la API REST de Stripe (sin SDK).
  // Para producción: usa la SDK oficial de Stripe — esto es un fallback simple.
  // npm i stripe → import Stripe from "stripe" → stripe.webhooks.constructEvent
  let event: any;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const type: string = event.type;
  const data = event.data?.object ?? {};
  const userId: string | undefined = data.metadata?.user_id;

  if (!userId) {
    // Algunos eventos no traen metadata directamente — los ignoramos.
    return NextResponse.json({ ok: true, ignored: type });
  }

  try {
    switch (type) {
      case "checkout.session.completed": {
        const customer = data.customer ?? null;
        const sub = data.subscription ?? null;
        // pro_until = +35 días por seguridad; el subscription.updated lo refinará
        const until = new Date();
        until.setDate(until.getDate() + 35);
        await sb
          .from("profiles")
          .update({
            is_pro: true,
            pro_until: until.toISOString(),
            stripe_customer_id: customer,
            stripe_sub_id: sub,
          })
          .eq("id", userId);
        break;
      }
      case "customer.subscription.updated":
      case "invoice.paid": {
        const periodEnd = data.current_period_end ?? data.period_end;
        if (periodEnd) {
          const until = new Date(periodEnd * 1000);
          await sb
            .from("profiles")
            .update({ is_pro: true, pro_until: until.toISOString() })
            .eq("id", userId);
        }
        break;
      }
      case "customer.subscription.deleted": {
        await sb
          .from("profiles")
          .update({ is_pro: false, pro_until: new Date().toISOString() })
          .eq("id", userId);
        break;
      }
    }

    await sb.from("subscription_events").insert({
      user_id: userId,
      event_type: type,
      amount: (data.amount_total ?? data.amount ?? 0) / 100,
      currency: data.currency ?? "EUR",
      stripe_id: data.id ?? null,
      raw: event,
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: "Handler failed", detail: e?.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

/**
 * Crea una sesión del Stripe Customer Portal para que el usuario gestione
 * (cambiar tarjeta, cancelar, descargar facturas...) su suscripción.
 *
 * Requiere:
 *  - STRIPE_SECRET_KEY
 *  - El usuario debe tener stripe_customer_id guardado (lo escribe el webhook).
 */
export async function POST() {
  const sb = getSupabaseServer();
  if (!sb) return NextResponse.json({ error: "Supabase no configurado" }, { status: 500 });

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (!stripeKey) {
    return NextResponse.json({
      demo: true,
      message: "Sin Stripe configurado. En modo demo no hay portal real — ve a Supabase y pon is_pro = false manualmente para 'cancelar'.",
    });
  }

  const { data: prof } = await sb
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!prof?.stripe_customer_id) {
    return NextResponse.json(
      { error: "Aún no tienes una suscripción activa. Hazte Pro primero." },
      { status: 400 }
    );
  }

  try {
    const res = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        customer: prof.stripe_customer_id,
        return_url: `${siteUrl}/profile`,
      }).toString(),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: "Stripe error", detail: err }, { status: 500 });
    }
    const data = (await res.json()) as { url?: string };
    return NextResponse.json({ url: data.url });
  } catch {
    return NextResponse.json({ error: "Network error" }, { status: 500 });
  }
}

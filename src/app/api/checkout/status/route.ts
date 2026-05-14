import { NextResponse } from "next/server";

/**
 * Indica al cliente si Stripe está configurado.
 * No expone ninguna clave — solo un booleano.
 */
export async function GET() {
  const stripeReady = Boolean(
    process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID
  );
  return NextResponse.json({ stripeReady });
}

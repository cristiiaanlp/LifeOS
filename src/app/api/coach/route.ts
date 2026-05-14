import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

const FALLBACKS = [
  "Has hecho 4 de 6 hábitos hoy. Si cierras «Leer 20 páginas» antes de cenar, mantienes tu racha y subes +30 XP a Inteligencia.",
  "Detecto que estudias mejor entre 10:00 y 12:00. Bloquea ahí lo más exigente — tu rendimiento histórico es +28% en esa franja.",
  "Vas +18% en XP esta semana. Estás a 1 buena tarde de subir de nivel. Sugerencia: gym a las 17h + lectura a las 22h.",
  "Tu ahorro va lento este mes. Si saltas dos cafés/semana liberas ~30€/mes para tu objetivo principal.",
  "Has dormido <7h tres días seguidos. Tu stat Salud caerá si sigue así. ¿Bloqueo «Dormir 7h+» como prioridad esta noche?",
];

const HOURLY_LIMIT_FREE = 5;
const HOURLY_LIMIT_PRO = 60;

function hourStart() {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  return d.toISOString();
}

export async function POST(req: NextRequest) {
  const sb = getSupabaseServer();
  const auth = sb ? (await sb.auth.getUser()).data.user : null;

  const { message, context } = (await req.json().catch(() => ({}))) as {
    message?: string;
    context?: unknown;
  };

  // Rate limit: solo BLOQUEAR aquí. Incrementaremos el contador
  // DESPUÉS de tener respuesta exitosa (más abajo) para no malgastar créditos
  // si Anthropic falla.
  let userIsPro = false;
  let userLimit = HOURLY_LIMIT_FREE;
  let currentCount = 0;
  if (sb && auth) {
    const hour = hourStart();
    const [{ data: usage }, { data: prof }] = await Promise.all([
      sb.from("coach_usage").select("count").eq("user_id", auth.id).eq("hour_start", hour).maybeSingle(),
      sb.from("profiles").select("is_pro, pro_until").eq("id", auth.id).maybeSingle(),
    ]);

    userIsPro =
      !!prof?.is_pro && (!prof?.pro_until || new Date(prof.pro_until) > new Date());
    userLimit = userIsPro ? HOURLY_LIMIT_PRO : HOURLY_LIMIT_FREE;
    currentCount = usage?.count ?? 0;

    if (currentCount >= userLimit) {
      return NextResponse.json(
        {
          mode: "rate_limited",
          limit: userLimit,
          isPro: userIsPro,
          reply: userIsPro
            ? `Has alcanzado el límite de ${userLimit} consultas por hora. Vuelve en un rato.`
            : `Has alcanzado el límite de ${userLimit} consultas/hora del plan Free. Hazte Pro para ${HOURLY_LIMIT_PRO}/h.`,
        },
        { status: 429 }
      );
    }
  }

  // Persistir mensaje del usuario
  if (sb && auth && message) {
    await sb.from("coach_messages").insert({
      user_id: auth.id,
      role: "user",
      content: message,
      mode: "live",
    });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  let reply = "";
  let mode: "live" | "fallback" | "error" = "fallback";

  if (!key) {
    const i = Math.abs((message ?? "").length + Date.now()) % FALLBACKS.length;
    reply = FALLBACKS[i];
    mode = "fallback";
  } else {
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 600,
          system:
            "Eres el coach de LifeOS, una app gamificada de productividad personal en español. " +
            "Hablas con tono cercano, directo y motivador. Recibes el estado del usuario " +
            "(hábitos, tareas, finanzas, estudio, fitness) y respondes con 1-3 sugerencias accionables, " +
            "concretas y específicas. Nunca des consejos genéricos. Usa cifras del contexto si las tienes.",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text:
                    `Mensaje del usuario: ${message ?? "(sin mensaje, dame lectura del día)"}\n\n` +
                    `Contexto JSON:\n${JSON.stringify(context ?? {}, null, 2)}`,
                },
              ],
            },
          ],
        }),
      });

      if (!resp.ok) {
        reply = "El coach está descansando. Intenta de nuevo en un momento.";
        mode = "error";
      } else {
        const data = (await resp.json()) as { content?: { type: string; text?: string }[] };
        reply = data.content?.find((c) => c.type === "text")?.text ?? "";
        mode = "live";
      }
    } catch {
      reply = FALLBACKS[0];
      mode = "error";
    }
  }

  // Persistir respuesta
  if (sb && auth && reply) {
    await sb.from("coach_messages").insert({
      user_id: auth.id,
      role: "coach",
      content: reply,
      mode,
    });

    // Incrementar rate-limit SOLO si llegamos aquí con respuesta válida.
    if (mode === "live" || mode === "fallback") {
      const hour = hourStart();
      if (currentCount > 0) {
        await sb
          .from("coach_usage")
          .update({ count: currentCount + 1 })
          .eq("user_id", auth.id)
          .eq("hour_start", hour);
      } else {
        await sb
          .from("coach_usage")
          .insert({ user_id: auth.id, hour_start: hour, count: 1 });
      }
    }
  }

  return NextResponse.json({ mode, reply });
}

// Servir historial al cliente vía GET
export async function GET() {
  const sb = getSupabaseServer();
  if (!sb) return NextResponse.json({ messages: [] });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ messages: [] });

  const { data } = await sb
    .from("coach_messages")
    .select("id, role, content, created_at, mode")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(80);

  return NextResponse.json({ messages: data ?? [] });
}

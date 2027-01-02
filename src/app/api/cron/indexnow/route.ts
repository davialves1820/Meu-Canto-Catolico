import { NextRequest, NextResponse } from "next/server";
import { notificarIndexNow } from "@/lib/server/services/indexNow";
import { lerCorpo } from "@/lib/server/utils/apiUsuario";

export const dynamic = "force-dynamic";

/**
 * Avisa o IndexNow sobre páginas novas ou alteradas, a pedido de quem tem o CRON_SECRET, por
 * exemplo depois de publicar um conteúdo: `curl -X POST -H "Authorization: Bearer $CRON_SECRET"
 * -d '{"caminhos":["/biblia/planos"]}' .../api/cron/indexnow`.
 */
export async function POST(request: NextRequest) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const corpo = await lerCorpo(request, 100_000);
  const caminhos = Array.isArray(corpo?.caminhos) ? corpo.caminhos.filter((c): c is string => typeof c === "string") : [];
  if (caminhos.length === 0) return NextResponse.json({ error: "Informe os caminhos." }, { status: 400 });

  const aceito = await notificarIndexNow(caminhos);
  return NextResponse.json({ ok: aceito, enviados: caminhos.length });
}

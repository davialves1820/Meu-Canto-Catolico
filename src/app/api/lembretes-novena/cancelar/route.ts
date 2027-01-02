import { NextRequest, NextResponse } from "next/server";
import { definirPreferenciaLembretes } from "@/lib/server/services/lembretesNovena";
import { tokenValido } from "@/lib/server/utils/emailLiturgia";
import { PADRAO_UUID } from "@/lib/server/utils/apiUsuario";
import { verificarRateLimit } from "@/lib/server/utils/rateLimit";

/** Desativa os lembretes pelo link do e-mail (botão da página ou "cancelar com um clique", RFC 8058). Só POST, como na liturgia. */
export async function POST(request: NextRequest) {
  const bloqueado = verificarRateLimit(request, { limite: 20, janela: 60_000 });
  if (bloqueado) return bloqueado;

  const id = request.nextUrl.searchParams.get("id") ?? "";
  const token = request.nextUrl.searchParams.get("t");
  if (!PADRAO_UUID.test(id) || !tokenValido(id, "lembrete-novena", token)) {
    return NextResponse.json({ error: "Link inválido." }, { status: 400 });
  }

  try {
    await definirPreferenciaLembretes(id, false);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[lembretes-novena]", error);
    return NextResponse.json({ error: "Serviço indisponível no momento." }, { status: 503 });
  }
}

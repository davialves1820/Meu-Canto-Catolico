import { NextRequest, NextResponse } from "next/server";
import { cancelarAssinatura } from "@/lib/server/services/assinaturaLiturgia";
import { tokenValido } from "@/lib/server/utils/emailLiturgia";
import { PADRAO_UUID } from "@/lib/server/utils/apiUsuario";
import { verificarRateLimit } from "@/lib/server/utils/rateLimit";

/**
 * Cancelamento por POST: serve à página de cancelar e ao "cancelar com um clique" dos clientes
 * de e-mail (RFC 8058). Só POST de propósito: um GET de antivírus ou pré-visualização de link
 * não pode cancelar a assinatura de ninguém.
 */
export async function POST(request: NextRequest) {
  const bloqueado = verificarRateLimit(request, { limite: 20, janela: 60_000 });
  if (bloqueado) return bloqueado;

  const id = request.nextUrl.searchParams.get("id") ?? "";
  const token = request.nextUrl.searchParams.get("t");
  if (!PADRAO_UUID.test(id) || !tokenValido(id, "cancelar", token)) {
    return NextResponse.json({ error: "Link inválido." }, { status: 400 });
  }

  const ok = await cancelarAssinatura(id);
  if (!ok) return NextResponse.json({ error: "Serviço indisponível no momento." }, { status: 503 });
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { verificarRateLimit } from "@/lib/server/utils/rateLimit";

export const PADRAO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SEM_CACHE = { "Cache-Control": "private, no-store" };

export const resposta = (corpo: unknown, status = 200) => NextResponse.json(corpo, { status, headers: SEM_CACHE });
export const erro = (mensagem: string, status: number) => resposta({ error: mensagem }, status);

/**
 * Porta de entrada das rotas de dados do usuário: limita abuso e exige login. O id vem sempre
 * da sessão, nunca do corpo ou da URL, para que ninguém acesse dados de outra conta.
 */
export async function exigirUsuario(request: NextRequest): Promise<{ userId: string } | NextResponse> {
  const bloqueado = verificarRateLimit(request, { limite: 60, janela: 60_000 });
  if (bloqueado) return bloqueado;

  const session = await auth();
  if (!session?.user?.id) return erro("Entre na sua conta para continuar.", 401);
  return { userId: session.user.id };
}

/** Corpo JSON pequeno; null se estiver malformado ou grande demais. */
export async function lerCorpo(request: NextRequest, maximo = 4_000): Promise<Record<string, unknown> | null> {
  try {
    const texto = await request.text();
    if (texto.length > maximo) return null;
    const corpo = JSON.parse(texto);
    return corpo && typeof corpo === "object" && !Array.isArray(corpo) ? (corpo as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Texto opcional: vazio vira null; undefined se o campo não é texto. */
export function textoOpcional(valor: unknown, maximo: number): string | null | undefined {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== "string") return undefined;
  const limpo = valor.trim();
  if (limpo.length > maximo) return undefined;
  return limpo === "" ? null : limpo;
}

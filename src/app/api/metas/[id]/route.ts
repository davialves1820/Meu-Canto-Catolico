import { NextRequest } from "next/server";
import { PADRAO_UUID, erro, exigirUsuario, lerCorpo, resposta } from "@/lib/server/utils/apiUsuario";
import { MetaInvalida, atualizarMeta, excluirMeta } from "@/lib/server/services/metasOracao";
import type { DadosMeta } from "@/lib/shared/historico";

const CAMPOS = ["tipo", "quantidade", "frequencia", "inicio", "fim", "pausada"] as const;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const { id } = await params;
  const corpo = await lerCorpo(request);
  if (!PADRAO_UUID.test(id) || !corpo) return erro("Dados inválidos.", 400);

  // Só os campos conhecidos; a validação do valor é do serviço.
  const alteracoes: Record<string, unknown> = {};
  for (const campo of CAMPOS) if (campo in corpo) alteracoes[campo] = corpo[campo];
  if ("pausada" in alteracoes && typeof alteracoes.pausada !== "boolean") return erro("Dados inválidos.", 400);

  try {
    const ok = await atualizarMeta(usuario.userId, id, alteracoes as Partial<DadosMeta> & { pausada?: boolean });
    return ok ? resposta({ ok: true }) : erro("Meta não encontrada.", 404);
  } catch (e) {
    if (e instanceof MetaInvalida) return erro(e.message, 400);
    console.error("[metas]", e);
    return erro("Não foi possível salvar a meta.", 500);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const { id } = await params;
  if (!PADRAO_UUID.test(id)) return erro("Meta não encontrada.", 404);

  try {
    const ok = await excluirMeta(usuario.userId, id);
    return ok ? resposta({ ok: true }) : erro("Meta não encontrada.", 404);
  } catch (e) {
    console.error("[metas]", e);
    return erro("Não foi possível excluir a meta.", 500);
  }
}

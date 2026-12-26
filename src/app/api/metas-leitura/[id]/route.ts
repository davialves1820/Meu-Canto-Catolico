import { NextRequest } from "next/server";
import { PADRAO_UUID, erro, exigirUsuario, lerCorpo, resposta } from "@/lib/server/utils/apiUsuario";
import { MetaLeituraInvalida, atualizarMetaLeitura, excluirMetaLeitura } from "@/lib/server/services/metasLeitura";
import { fusoValido } from "@/lib/shared/historico";
import type { DadosMetaLeitura } from "@/lib/shared/leitura";

const CAMPOS = ["tipo", "livro", "quantidade", "frequencia", "inicio", "fim", "pausada"] as const;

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
  const fuso = fusoValido(corpo.fuso) ? corpo.fuso : null;

  try {
    const ok = await atualizarMetaLeitura(
      usuario.userId,
      id,
      alteracoes as Partial<DadosMetaLeitura> & { pausada?: boolean },
      fuso
    );
    return ok ? resposta({ ok: true }) : erro("Meta não encontrada.", 404);
  } catch (e) {
    if (e instanceof MetaLeituraInvalida) return erro(e.message, 400);
    console.error("[metas-leitura]", e);
    return erro("Não foi possível salvar a meta.", 500);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const { id } = await params;
  if (!PADRAO_UUID.test(id)) return erro("Meta não encontrada.", 404);

  try {
    const ok = await excluirMetaLeitura(usuario.userId, id);
    return ok ? resposta({ ok: true }) : erro("Meta não encontrada.", 404);
  } catch (e) {
    console.error("[metas-leitura]", e);
    return erro("Não foi possível excluir a meta.", 500);
  }
}

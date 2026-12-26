import { NextRequest } from "next/server";
import { PADRAO_UUID, erro, exigirUsuario, lerCorpo, resposta, textoOpcional } from "@/lib/server/utils/apiUsuario";
import { atualizarAnotacaoLeitura, excluirLeitura } from "@/lib/server/services/historicoLeitura";
import { LIMITES } from "@/lib/shared/historico";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const { id } = await params;
  const corpo = await lerCorpo(request);
  const anotacao = textoOpcional(corpo?.anotacao, LIMITES.anotacao);
  if (!PADRAO_UUID.test(id) || !corpo || !("anotacao" in corpo) || anotacao === undefined) {
    return erro("Dados inválidos.", 400);
  }

  try {
    const ok = await atualizarAnotacaoLeitura(usuario.userId, id, anotacao);
    return ok ? resposta({ ok: true }) : erro("Registro não encontrado.", 404);
  } catch (e) {
    console.error("[leituras]", e);
    return erro("Não foi possível salvar a anotação.", 500);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const { id } = await params;
  if (!PADRAO_UUID.test(id)) return erro("Registro não encontrado.", 404);

  try {
    const ok = await excluirLeitura(usuario.userId, id);
    return ok ? resposta({ ok: true }) : erro("Registro não encontrado.", 404);
  } catch (e) {
    console.error("[leituras]", e);
    return erro("Não foi possível excluir o registro.", 500);
  }
}

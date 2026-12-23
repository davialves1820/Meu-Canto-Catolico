import { NextRequest } from "next/server";
import { erro, exigirUsuario, lerCorpo, resposta, textoOpcional } from "@/lib/server/utils/apiUsuario";
import { listarHistorico, registrarOracao } from "@/lib/server/services/historicoOracao";
import { LIMITES, PADRAO_REFERENCIA, diaValido, ehTipo, fusoValido } from "@/lib/shared/historico";

export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const p = request.nextUrl.searchParams;
  const de = p.get("de");
  const ate = p.get("ate");
  const tipo = p.get("tipo");
  if ((de && !diaValido(de)) || (ate && !diaValido(ate)) || (tipo && !ehTipo(tipo))) {
    return erro("Filtro inválido.", 400);
  }

  try {
    const registros = await listarHistorico(usuario.userId, {
      de: de ?? undefined,
      ate: ate ?? undefined,
      tipo: tipo && ehTipo(tipo) ? tipo : undefined,
    });
    return resposta({ registros });
  } catch (e) {
    console.error("[historico]", e);
    return erro("Não foi possível carregar o histórico.", 500);
  }
}

export async function POST(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const corpo = await lerCorpo(request);
  if (!corpo) return erro("Dados inválidos.", 400);

  const { tipo, referencia, nome, fuso } = corpo;
  const anotacao = textoOpcional(corpo.anotacao, LIMITES.anotacao);
  if (
    !ehTipo(tipo) ||
    typeof referencia !== "string" ||
    !PADRAO_REFERENCIA.test(referencia) ||
    typeof nome !== "string" ||
    nome.trim() === "" ||
    nome.length > LIMITES.nome ||
    !fusoValido(fuso) ||
    anotacao === undefined
  ) {
    return erro("Dados inválidos.", 400);
  }

  try {
    const { registro, duplicado } = await registrarOracao(usuario.userId, {
      tipo,
      referencia,
      nome: nome.trim(),
      anotacao,
      fuso,
    });
    return resposta({ registro, duplicado }, duplicado ? 200 : 201);
  } catch (e) {
    console.error("[historico]", e);
    return erro("Não foi possível registrar a oração.", 500);
  }
}

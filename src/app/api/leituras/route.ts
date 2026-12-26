import { NextRequest } from "next/server";
import { erro, exigirUsuario, lerCorpo, resposta, textoOpcional } from "@/lib/server/utils/apiUsuario";
import { listarLeituras, registrarLeitura } from "@/lib/server/services/historicoLeitura";
import { resolverLeitura } from "@/lib/server/services/conteudoLeitura";
import { LIMITES, PADRAO_REFERENCIA, diaValido, fusoValido } from "@/lib/shared/historico";
import { ehTipoLeitura } from "@/lib/shared/leitura";

export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const p = request.nextUrl.searchParams;
  const de = p.get("de");
  const ate = p.get("ate");
  const tipo = p.get("tipo");
  if ((de && !diaValido(de)) || (ate && !diaValido(ate)) || (tipo && !ehTipoLeitura(tipo))) {
    return erro("Filtro inválido.", 400);
  }

  try {
    const registros = await listarLeituras(usuario.userId, {
      de: de ?? undefined,
      ate: ate ?? undefined,
      tipo: tipo && ehTipoLeitura(tipo) ? tipo : undefined,
    });
    return resposta({ registros });
  } catch (e) {
    console.error("[leituras]", e);
    return erro("Não foi possível carregar as leituras.", 500);
  }
}

export async function POST(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const corpo = await lerCorpo(request);
  if (!corpo) return erro("Dados inválidos.", 400);

  const { tipo, referencia, fuso } = corpo;
  const anotacao = textoOpcional(corpo.anotacao, LIMITES.anotacao);
  if (!ehTipoLeitura(tipo) || typeof referencia !== "string" || !PADRAO_REFERENCIA.test(referencia) || !fusoValido(fuso) || anotacao === undefined) {
    return erro("Dados inválidos.", 400);
  }

  try {
    // O nome e o grupo vêm do conteúdo real, não do que o navegador enviou.
    const conteudo = await resolverLeitura(tipo, referencia);
    if (!conteudo) return erro("Conteúdo não encontrado.", 400);

    const { registro, duplicado } = await registrarLeitura(usuario.userId, {
      tipo,
      referencia,
      grupo: conteudo.grupo,
      nome: conteudo.nome,
      anotacao,
      fuso,
    });
    return resposta({ registro, duplicado }, duplicado ? 200 : 201);
  } catch (e) {
    console.error("[leituras]", e);
    return erro("Não foi possível registrar a leitura.", 500);
  }
}

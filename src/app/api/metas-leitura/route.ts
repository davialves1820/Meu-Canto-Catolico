import { NextRequest } from "next/server";
import { erro, exigirUsuario, lerCorpo, resposta } from "@/lib/server/utils/apiUsuario";
import { MetaLeituraInvalida, criarMetaLeitura, listarMetasLeitura } from "@/lib/server/services/metasLeitura";
import { fusoValido } from "@/lib/shared/historico";
import type { DadosMetaLeitura } from "@/lib/shared/leitura";

export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const fuso = request.nextUrl.searchParams.get("fuso");
  if (!fusoValido(fuso)) return erro("Fuso horário inválido.", 400);

  try {
    return resposta({ metas: await listarMetasLeitura(usuario.userId, fuso) });
  } catch (e) {
    console.error("[metas-leitura]", e);
    return erro("Não foi possível carregar as metas.", 500);
  }
}

export async function POST(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const corpo = await lerCorpo(request);
  if (!corpo || !fusoValido(corpo.fuso)) return erro("Dados inválidos.", 400);

  try {
    const id = await criarMetaLeitura(
      usuario.userId,
      {
        tipo: corpo.tipo,
        livro: corpo.livro ?? null,
        quantidade: corpo.quantidade,
        frequencia: corpo.frequencia,
        inicio: corpo.inicio,
        fim: corpo.fim ?? null,
      } as DadosMetaLeitura,
      corpo.fuso
    );
    return resposta({ id }, 201);
  } catch (e) {
    if (e instanceof MetaLeituraInvalida) return erro(e.message, 400);
    console.error("[metas-leitura]", e);
    return erro("Não foi possível criar a meta.", 500);
  }
}

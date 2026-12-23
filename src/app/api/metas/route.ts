import { NextRequest } from "next/server";
import { erro, exigirUsuario, lerCorpo, resposta } from "@/lib/server/utils/apiUsuario";
import { MetaInvalida, criarMeta, listarMetas } from "@/lib/server/services/metasOracao";
import { fusoValido, type DadosMeta } from "@/lib/shared/historico";

export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const fuso = request.nextUrl.searchParams.get("fuso");
  if (!fusoValido(fuso)) return erro("Fuso horário inválido.", 400);

  try {
    return resposta({ metas: await listarMetas(usuario.userId, fuso) });
  } catch (e) {
    console.error("[metas]", e);
    return erro("Não foi possível carregar as metas.", 500);
  }
}

export async function POST(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const corpo = await lerCorpo(request);
  if (!corpo) return erro("Dados inválidos.", 400);

  try {
    const id = await criarMeta(usuario.userId, {
      tipo: corpo.tipo,
      quantidade: corpo.quantidade,
      frequencia: corpo.frequencia,
      inicio: corpo.inicio,
      fim: corpo.fim ?? null,
    } as DadosMeta);
    return resposta({ id }, 201);
  } catch (e) {
    if (e instanceof MetaInvalida) return erro(e.message, 400);
    console.error("[metas]", e);
    return erro("Não foi possível criar a meta.", 500);
  }
}

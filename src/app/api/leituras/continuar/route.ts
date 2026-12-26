import { NextRequest } from "next/server";
import { erro, exigirUsuario, resposta } from "@/lib/server/utils/apiUsuario";
import { continuarLendo } from "@/lib/server/services/historicoLeitura";

/** O ponto seguinte à última leitura da Bíblia e do Catecismo. */
export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  try {
    return resposta({ pontos: await continuarLendo(usuario.userId) });
  } catch (e) {
    console.error("[leituras]", e);
    return erro("Não foi possível carregar o ponto de leitura.", 500);
  }
}

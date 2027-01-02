import { NextRequest } from "next/server";
import { erro, exigirUsuario, lerCorpo, resposta } from "@/lib/server/utils/apiUsuario";
import { definirPreferenciaLembretes, lerPreferenciaLembretes } from "@/lib/server/services/lembretesNovena";

export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  try {
    return resposta({ ativo: await lerPreferenciaLembretes(usuario.userId) });
  } catch (e) {
    console.error("[lembretes-novena]", e);
    return erro("Não foi possível carregar a preferência.", 500);
  }
}

export async function PUT(request: NextRequest) {
  const usuario = await exigirUsuario(request);
  if ("status" in usuario) return usuario;

  const corpo = await lerCorpo(request, 200);
  if (typeof corpo?.ativo !== "boolean") return erro("Dados inválidos.", 400);

  try {
    if (!(await definirPreferenciaLembretes(usuario.userId, corpo.ativo))) return erro("Conta não encontrada.", 404);
    return resposta({ ativo: corpo.ativo });
  } catch (e) {
    console.error("[lembretes-novena]", e);
    return erro("Não foi possível salvar a preferência.", 500);
  }
}

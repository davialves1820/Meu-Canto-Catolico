import { getPrisma } from "@/lib/server/prisma";
import { deveAlertar } from "@/lib/server/utils/liturgiaCache";
import { enviarEmailAlerta } from "./email";

/**
 * Avisa o responsável por e-mail, no máximo uma vez por período para cada `chave`: uma falha
 * que dura horas gera um aviso, não dezenas. Só registra o aviso se o e-mail saiu de fato.
 */
export async function alertar(chave: string, assunto: string, mensagem: string, agora = new Date()): Promise<boolean> {
  const prisma = getPrisma();
  if (!prisma) return false;

  try {
    const anterior = await prisma.alertaEnviado.findUnique({ where: { chave } });
    if (!deveAlertar(anterior?.enviadoEm ?? null, agora)) return false;
    if (!(await enviarEmailAlerta({ assunto, mensagem }))) return false;
    await prisma.alertaEnviado.upsert({
      where: { chave },
      create: { chave, enviadoEm: agora },
      update: { enviadoEm: agora },
    });
    return true;
  } catch (error) {
    console.error("[alertas] Não foi possível enviar o alerta:", error);
    return false;
  }
}

import { getPrisma } from "@/lib/server/prisma";
import { siteConfig } from "@/config/site";
import { gerarToken } from "@/lib/server/utils/emailLiturgia";

export const REENVIO_CONFIRMACAO_MS = 10 * 60_000;
export const VALIDADE_PENDENTE_MS = 7 * 24 * 3_600_000;

export const urlBase = () => process.env.NEXTAUTH_URL ?? siteConfig.url;

export function linkConfirmar(id: string): string {
  return `${urlBase()}/liturgia-email/confirmar?id=${id}&t=${gerarToken(id, "confirmar")}`;
}

export function linkCancelar(id: string): string {
  return `${urlBase()}/liturgia-email/cancelar?id=${id}&t=${gerarToken(id, "cancelar")}`;
}

/** Mesmo endereço sem a página: aceita POST e serve ao "cancelar com um clique" do cliente de e-mail. */
export function linkCancelarUmClique(id: string): string {
  return `${urlBase()}/api/liturgia-email/cancelar?id=${id}&t=${gerarToken(id, "cancelar")}`;
}

export type ResultadoPedido =
  | { tipo: "enviar-confirmacao"; id: string }
  | { tipo: "nada" }
  | { tipo: "sem-banco" };

/**
 * Registra o pedido e diz se é preciso mandar o e-mail de confirmação. Quem já confirmou, ou
 * pediu há pouco, não recebe outro: assim a rota não vira forma de disparar e-mails em
 * endereços alheios, e a resposta é a mesma em todos os casos.
 */
export async function registrarPedido(email: string, agora = new Date()): Promise<ResultadoPedido> {
  const prisma = getPrisma();
  if (!prisma) return { tipo: "sem-banco" };

  const existente = await prisma.assinaturaLiturgia.findUnique({ where: { email } });
  if (existente?.confirmadaEm) return { tipo: "nada" };

  if (existente) {
    const ultima = existente.confirmacaoEnviadaEm?.getTime() ?? 0;
    if (agora.getTime() - ultima < REENVIO_CONFIRMACAO_MS) return { tipo: "nada" };
    return { tipo: "enviar-confirmacao", id: existente.id };
  }

  const criada = await prisma.assinaturaLiturgia.create({ data: { email } });
  return { tipo: "enviar-confirmacao", id: criada.id };
}

export async function marcarConfirmacaoEnviada(id: string, agora = new Date()): Promise<void> {
  await getPrisma()?.assinaturaLiturgia.update({ where: { id }, data: { confirmacaoEnviadaEm: agora } });
}

/** Idempotente: confirmar de novo não muda nada. false se a assinatura não existe mais. */
export async function confirmarAssinatura(id: string): Promise<boolean> {
  const prisma = getPrisma();
  if (!prisma) return false;
  const { count } = await prisma.assinaturaLiturgia.updateMany({
    where: { id, confirmadaEm: null },
    data: { confirmadaEm: new Date() },
  });
  if (count > 0) return true;
  return (await prisma.assinaturaLiturgia.count({ where: { id } })) > 0;
}

/** Apaga a assinatura (e com ela o e-mail). Sempre "ok", exista ou não. */
export async function cancelarAssinatura(id: string): Promise<boolean> {
  const prisma = getPrisma();
  if (!prisma) return false;
  await prisma.assinaturaLiturgia.deleteMany({ where: { id } });
  return true;
}

export async function removerPendentesAntigas(agora = new Date()): Promise<number> {
  const prisma = getPrisma();
  if (!prisma) return 0;
  const { count } = await prisma.assinaturaLiturgia.deleteMany({
    where: { confirmadaEm: null, criadaEm: { lt: new Date(agora.getTime() - VALIDADE_PENDENTE_MS) } },
  });
  return count;
}

export async function listarParaEnvio(dia: string): Promise<{ id: string; email: string }[]> {
  const prisma = getPrisma();
  if (!prisma) return [];
  return prisma.assinaturaLiturgia.findMany({
    where: { confirmadaEm: { not: null }, OR: [{ ultimoEnvio: null }, { ultimoEnvio: { not: dia } }] },
    select: { id: true, email: true },
    orderBy: { criadaEm: "asc" },
  });
}

export async function marcarEnviadas(ids: string[], dia: string): Promise<void> {
  if (ids.length === 0) return;
  await getPrisma()?.assinaturaLiturgia.updateMany({ where: { id: { in: ids } }, data: { ultimoEnvio: dia } });
}

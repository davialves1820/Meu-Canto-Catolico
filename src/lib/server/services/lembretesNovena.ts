import { getPrisma } from "@/lib/server/prisma";
import { getNovenasResumo } from "@/lib/server/services/novenas";
import { enviarLembretesNovenaEmLote, type LembreteNovenaParaEnviar } from "@/lib/server/services/email";
import { urlBase } from "@/lib/server/services/assinaturaLiturgia";
import { gerarToken } from "@/lib/server/utils/emailLiturgia";
import { montarEmailLembreteNovena } from "@/lib/server/utils/emailNovena";
import { lembretesDaPessoa, novenasQueComecamAmanha } from "@/lib/shared/lembreteNovena";
import { normalizarFavoritos } from "@/lib/client/favoritos";

const TAMANHO_LOTE = 100;

export function linkDesativarLembretes(userId: string): string {
  return `${urlBase()}/lembretes-novena/cancelar?id=${userId}&t=${gerarToken(userId, "lembrete-novena")}`;
}

export function linkDesativarUmClique(userId: string): string {
  return `${urlBase()}/api/lembretes-novena/cancelar?id=${userId}&t=${gerarToken(userId, "lembrete-novena")}`;
}

export async function lerPreferenciaLembretes(userId: string): Promise<boolean> {
  const usuario = await getPrisma()?.user.findUnique({ where: { id: userId }, select: { lembretesNovena: true } });
  return usuario?.lembretesNovena ?? false;
}

export async function definirPreferenciaLembretes(userId: string, ativo: boolean): Promise<boolean> {
  const prisma = getPrisma();
  if (!prisma) return false;
  const { count } = await prisma.user.updateMany({ where: { id: userId }, data: { lembretesNovena: ativo } });
  return count > 0;
}

/**
 * Manda o aviso "amanhã começa a novena X" a quem ativou os lembretes e favoritou a novena.
 * Idempotente: o que já foi avisado fica registrado, então o cron pode rodar várias vezes no dia.
 */
export async function enviarLembretesDeNovena(hoje: string): Promise<{ enviados: number }> {
  const prisma = getPrisma();
  if (!prisma) return { enviados: 0 };

  const resumo = await getNovenasResumo();
  const comecam = novenasQueComecamAmanha(resumo, hoje);
  if (comecam.length === 0) return { enviados: 0 };

  const titulos = new Map(resumo.map((n) => [n.slug, n.titulo]));
  const usuarios = await prisma.user.findMany({
    where: { lembretesNovena: true, progressos: { some: { chave: "favoritos:novenas" } } },
    select: {
      id: true,
      email: true,
      progressos: { where: { chave: "favoritos:novenas" }, select: { dados: true } },
      lembretesNovenaEnviados: {
        where: { novena: { in: comecam.map((n) => n.slug) }, inicio: comecam[0].inicio },
        select: { novena: true, inicio: true },
      },
    },
  });

  const pendentes: { userId: string; itens: { novena: string; inicio: string }[]; email: LembreteNovenaParaEnviar }[] = [];
  for (const u of usuarios) {
    const jaEnviados = new Set(u.lembretesNovenaEnviados.map((e) => `${e.novena}|${e.inicio}`));
    const itens = lembretesDaPessoa(comecam, normalizarFavoritos(u.progressos[0]?.dados), jaEnviados);
    if (itens.length === 0) continue;

    const { assunto, corpo } = montarEmailLembreteNovena(
      itens.map((i) => ({ titulo: titulos.get(i.slug) ?? i.slug, inicio: i.inicio, link: `${urlBase()}/novenas/${i.slug}` })),
    );
    pendentes.push({
      userId: u.id,
      itens: itens.map((i) => ({ novena: i.slug, inicio: i.inicio })),
      email: {
        para: u.email,
        assunto,
        corpo,
        linkCancelar: linkDesativarLembretes(u.id),
        linkCancelarUmClique: linkDesativarUmClique(u.id),
      },
    });
  }

  let enviados = 0;
  for (let i = 0; i < pendentes.length; i += TAMANHO_LOTE) {
    const lote = pendentes.slice(i, i + TAMANHO_LOTE);
    if (!(await enviarLembretesNovenaEmLote(lote.map((p) => p.email)))) continue;
    await prisma.lembreteNovenaEnviado.createMany({
      data: lote.flatMap((p) => p.itens.map((item) => ({ userId: p.userId, ...item }))),
      skipDuplicates: true,
    });
    enviados += lote.length;
  }
  return { enviados };
}

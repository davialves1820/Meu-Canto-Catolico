import { NextRequest, NextResponse } from "next/server";
import { buscarLiturgiaDaApi, getLiturgiaDiaria } from "@/lib/server/services/liturgia";
import { notificarIndexNow } from "@/lib/server/services/indexNow";
import { alertar } from "@/lib/server/services/alertas";
import { enviarLiturgiaEmLote } from "@/lib/server/services/email";
import {
  linkCancelar,
  linkCancelarUmClique,
  listarParaEnvio,
  marcarEnviadas,
  removerPendentesAntigas,
  urlBase,
} from "@/lib/server/services/assinaturaLiturgia";
import { enviarLembretesDeNovena } from "@/lib/server/services/lembretesNovena";
import { montarEmailLiturgia } from "@/lib/server/utils/emailLiturgia";
import { hojeEmBrasilia } from "@/lib/shared/novenas";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const TAMANHO_LOTE = 100;

/** Chamada todo dia pelo Vercel Cron, que manda `Authorization: Bearer ${CRON_SECRET}`. */
export async function GET(request: NextRequest) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const hoje = hojeEmBrasilia();
  const descartadas = await removerPendentesAntigas();

  // Mesma rotina diária: lembretes de novenas favoritas que começam amanhã (idempotente).
  const lembretes = await enviarLembretesDeNovena(hoje).catch((error) => {
    console.error("[cron] Lembretes de novena falharam:", error);
    return { enviados: 0 };
  });

  // Verifica a API mesmo sem assinantes: é aqui que a falha da liturgia é notada e avisada.
  const [ano, mes, dia] = hoje.split("-");
  let saudavel = true;
  try {
    await buscarLiturgiaDaApi(String(Number(dia)), String(Number(mes)), ano);
  } catch (error) {
    saudavel = false;
    await alertar(
      "liturgia-api",
      "A liturgia diária está falhando",
      `Não foi possível buscar a liturgia de ${hoje} na API externa.\n\nErro: ${error instanceof Error ? error.message : String(error)}\n\nEnquanto isso o site usa a última cópia guardada de cada dia, e o e-mail diário tenta de novo mais tarde.`,
    );
  }

  // Páginas que mudam todo dia: avisa o Bing e companhia (o Google segue o sitemap). Falha não atrapalha.
  if (saudavel) await notificarIndexNow(["/", "/liturgia", "/noticias"]);

  const destinatarios = await listarParaEnvio(hoje);
  if (destinatarios.length === 0) return NextResponse.json({ ok: saudavel, enviados: 0, descartadas, lembretes: lembretes.enviados });

  // Se a API caiu, getLiturgiaDiaria devolve a cópia do dia (quando já foi vista antes).
  const liturgia = await getLiturgiaDiaria(String(Number(dia)), String(Number(mes)), ano);
  if (!liturgia) {
    return NextResponse.json({ error: "Liturgia indisponível; tentaremos de novo." }, { status: 503 });
  }

  const { assunto, corpo } = montarEmailLiturgia(liturgia, `${urlBase()}/liturgia`);

  let enviados = 0;
  for (let i = 0; i < destinatarios.length; i += TAMANHO_LOTE) {
    const lote = destinatarios.slice(i, i + TAMANHO_LOTE);
    const ok = await enviarLiturgiaEmLote(
      lote.map(({ id, email }) => ({
        para: email,
        assunto,
        corpo,
        linkCancelar: linkCancelar(id),
        linkCancelarUmClique: linkCancelarUmClique(id),
      })),
    );
    if (!ok) continue; // não marca: a próxima execução do dia tenta de novo
    await marcarEnviadas(lote.map((d) => d.id), hoje);
    enviados += lote.length;
  }

  return NextResponse.json({ ok: enviados === destinatarios.length, enviados, total: destinatarios.length, descartadas, lembretes: lembretes.enviados });
}

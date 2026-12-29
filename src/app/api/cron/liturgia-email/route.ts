import { NextRequest, NextResponse } from "next/server";
import { getLiturgiaDiaria } from "@/lib/server/services/liturgia";
import { enviarLiturgiaEmLote } from "@/lib/server/services/email";
import {
  linkCancelar,
  linkCancelarUmClique,
  listarParaEnvio,
  marcarEnviadas,
  removerPendentesAntigas,
  urlBase,
} from "@/lib/server/services/assinaturaLiturgia";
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

  const destinatarios = await listarParaEnvio(hoje);
  if (destinatarios.length === 0) return NextResponse.json({ ok: true, enviados: 0, descartadas });

  const [ano, mes, dia] = hoje.split("-");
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

  return NextResponse.json({ ok: enviados === destinatarios.length, enviados, total: destinatarios.length, descartadas });
}

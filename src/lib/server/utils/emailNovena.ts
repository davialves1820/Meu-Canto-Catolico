import { escaparHtml } from "./emailLiturgia";
import { formatarDiaMes } from "@/lib/shared/novenas";

export interface NovenaDoLembrete {
  titulo: string;
  inicio: string;
  link: string;
}

/** E-mail que avisa que novenas favoritas começam amanhã. Títulos e links passam por `escaparHtml`. */
export function montarEmailLembreteNovena(novenas: NovenaDoLembrete[]): { assunto: string; corpo: string } {
  const assunto =
    novenas.length === 1
      ? `Amanhã começa a ${novenas[0].titulo}`
      : `Amanhã começam ${novenas.length} novenas que você favoritou`;

  const itens = novenas
    .map(
      (n) => `
        <li style="margin: 0 0 14px;">
          <strong>${escaparHtml(n.titulo)}</strong><br />
          <span style="color: #4d4540;">Começa amanhã, ${escaparHtml(formatarDiaMes(n.inicio))}.</span><br />
          <a href="${escaparHtml(n.link)}" style="color: #755b00;">Abrir a novena</a>
        </li>`,
    )
    .join("");

  const corpo = `
    <p>Uma novena que você favoritou está para começar:</p>
    <ul style="padding-left: 18px; margin: 16px 0;">${itens}</ul>
  `;
  return { assunto, corpo };
}

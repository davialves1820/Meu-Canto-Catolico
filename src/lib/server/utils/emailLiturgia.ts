import { createHmac, timingSafeEqual } from "node:crypto";
import type { LiturgiaDiaria, Leitura } from "@/types/liturgia";

/** Utilidades puras da assinatura da liturgia por e-mail (sem banco nem rede, fáceis de testar). */

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** E-mail normalizado (minúsculas, sem espaços) ou null se não for um endereço plausível. */
export function normalizarEmail(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const email = valor.trim().toLowerCase();
  if (email.length > 254 || !REGEX_EMAIL.test(email)) return null;
  return email;
}

export type AcaoToken = "confirmar" | "cancelar" | "lembrete-novena";

/**
 * Links de confirmar/cancelar não precisam de tabela de tokens: o token é um HMAC do id da
 * assinatura com a ação. Quem não tem o AUTH_SECRET não consegue forjá-lo, e o token de
 * confirmar não serve para cancelar (nem o contrário).
 */
export function gerarToken(id: string, acao: AcaoToken, segredo = process.env.AUTH_SECRET): string {
  if (!segredo) throw new Error("AUTH_SECRET não configurado.");
  return createHmac("sha256", segredo).update(`${acao}:${id}`).digest("hex");
}

export function tokenValido(id: string, acao: AcaoToken, token: unknown, segredo = process.env.AUTH_SECRET): boolean {
  if (typeof token !== "string" || !segredo) return false;
  const esperado = Buffer.from(gerarToken(id, acao, segredo));
  const recebido = Buffer.from(token);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const paragrafos = (texto: string) =>
  texto
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="margin: 0 0 10px; line-height: 1.55;">${escaparHtml(p)}</p>`)
    .join("");

function bloco(titulo: string, leitura: Leitura | undefined): string {
  if (!leitura?.texto) return "";
  const ref = leitura.referencia ? ` <span style="font-weight: normal; color: #4d4540;">— ${escaparHtml(leitura.referencia)}</span>` : "";
  return `
    <h3 style="color: #755b00; margin: 24px 0 8px; font-size: 16px;">${escaparHtml(titulo)}${ref}</h3>
    ${paragrafos(leitura.texto)}
  `;
}

export interface EmailLiturgia {
  assunto: string;
  corpo: string;
}

/** Monta o e-mail diário. O texto vem de uma API externa, então tudo passa por `escaparHtml`. */
export function montarEmailLiturgia(liturgia: LiturgiaDiaria, linkSite: string): EmailLiturgia {
  const salmo = liturgia.salmo?.texto
    ? `
      <h3 style="color: #755b00; margin: 24px 0 8px; font-size: 16px;">Salmo${liturgia.salmo.referencia ? ` <span style="font-weight: normal; color: #4d4540;">— ${escaparHtml(liturgia.salmo.referencia)}</span>` : ""}</h3>
      ${liturgia.salmo.refrao ? `<p style="margin: 0 0 10px;"><strong>${escaparHtml(liturgia.salmo.refrao)}</strong></p>` : ""}
      ${paragrafos(liturgia.salmo.texto)}
    `
    : "";

  const corpo = `
    <p style="margin: 0 0 4px; color: #4d4540;">${escaparHtml(liturgia.data)}</p>
    <p style="margin: 0 0 16px;"><strong>${escaparHtml(liturgia.liturgia)}</strong></p>
    ${bloco("Primeira leitura", liturgia.primeiraLeitura)}
    ${salmo}
    ${bloco("Segunda leitura", liturgia.segundaLeitura)}
    ${bloco("Evangelho", liturgia.evangelho)}
    <p style="text-align: center; margin: 28px 0;">
      <a href="${escaparHtml(linkSite)}" style="background: #755b00; color: #fbf9f4; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
        Ver a liturgia completa
      </a>
    </p>
  `;

  return { assunto: `Liturgia de hoje — ${liturgia.liturgia || liturgia.data}`, corpo };
}

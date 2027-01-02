import { siteConfig } from "@/config/site";

/**
 * IndexNow: avisa o Bing e outros buscadores (Yandex, Seznam, Naver) que páginas mudaram, em vez
 * de esperar o rastreio. A chave fica em INDEXNOW_KEY e é servida em /indexnow-key.txt.
 * O Google não usa o IndexNow: para ele vale o sitemap e o Search Console.
 */
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAXIMO_URLS = 10_000;

export const urlDaChave = () => `${siteConfig.url}/indexnow-key.txt`;

/** A chave precisa ter de 8 a 128 caracteres: letras, números e hífen (regra do protocolo). */
export const chaveValida = (chave: string | undefined): chave is string => !!chave && /^[A-Za-z0-9-]{8,128}$/.test(chave);

/** Corpo do pedido; só aceita caminhos do próprio site (começando por "/"), sem repetir. */
export function montarPedidoIndexNow(chave: string, caminhos: string[]) {
  const host = new URL(siteConfig.url).host;
  const urls = [...new Set(caminhos.filter((c) => /^\/[^\s]*$/.test(c)))]
    .slice(0, MAXIMO_URLS)
    .map((c) => `${siteConfig.url}${c}`);
  return { host, key: chave, keyLocation: urlDaChave(), urlList: urls };
}

/** Avisa os buscadores. Falhar aqui nunca pode atrapalhar quem chamou; devolve se foi aceito. */
export async function notificarIndexNow(caminhos: string[]): Promise<boolean> {
  const chave = process.env.INDEXNOW_KEY;
  if (!chaveValida(chave)) return false;
  const pedido = montarPedidoIndexNow(chave, caminhos);
  if (pedido.urlList.length === 0) return false;

  try {
    const resposta = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(pedido),
      signal: AbortSignal.timeout(8_000),
    });
    // 200 e 202 = aceito (202: a chave ainda vai ser validada).
    if (!resposta.ok) console.error("[indexnow] Resposta inesperada:", resposta.status);
    return resposta.ok;
  } catch (error) {
    console.error("[indexnow] Falha ao avisar:", error);
    return false;
  }
}

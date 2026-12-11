/** Resume um texto para a mensagem de compartilhamento, cortando em fim de palavra. */
export function resumirParaCompartilhar(texto: string, max = 240): string {
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (limpo.length <= max) return limpo;
  const corte = limpo.slice(0, max);
  const ultimoEspaco = corte.lastIndexOf(" ");
  // Se o corte caiu no meio de uma palavra longa, volta ao último espaço (quando houver um razoável).
  const base = ultimoEspaco > max * 0.6 ? corte.slice(0, ultimoEspaco) : corte;
  return `${base.replace(/[\s,;:.\-–—]+$/, "")}…`;
}

/** Monta o link absoluto de compartilhamento: o caminho dado, ou a página atual. */
export function urlParaCompartilhar(origem: string, atual: string, caminho?: string): string {
  return caminho ? new URL(caminho, origem).toString() : atual;
}

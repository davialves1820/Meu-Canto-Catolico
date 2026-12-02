import type { ArtigoGuia } from "@/config/guia";

/** Minúsculas, sem acento e com hífen virando espaço ("extrema-unção" acha "extrema uncao"). */
export function normalizarBuscaGuia(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function textoPesquisavel(artigo: ArtigoGuia): string {
  return normalizarBuscaGuia([artigo.titulo, artigo.resumo, artigo.tema, ...artigo.palavrasChave].join(" "));
}

/**
 * Filtra os artigos pelo tema (null = todos) e pelo texto digitado.
 * Cada palavra da busca precisa aparecer no artigo, em qualquer ordem: "documentos padrinho" acha o artigo do Batismo.
 */
export function buscarArtigosGuia(artigos: ArtigoGuia[], busca: string, tema: string | null): ArtigoGuia[] {
  const termos = normalizarBuscaGuia(busca).split(" ").filter(Boolean);
  return artigos.filter((artigo) => {
    if (tema && artigo.tema !== tema) return false;
    if (termos.length === 0) return true;
    const texto = textoPesquisavel(artigo);
    return termos.every((t) => texto.includes(t));
  });
}

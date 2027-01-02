/** Títulos e descrições das páginas de conteúdo, montados para serem únicos e informativos na busca. */

const LIMITE_DESCRICAO = 155;

const compactar = (texto: string) => texto.replace(/\s+/g, " ").trim();

function cortar(texto: string, limite: number): string {
  const limpo = compactar(texto);
  if (limpo.length <= limite) return limpo;
  // Corta na última palavra inteira antes do limite.
  const corte = limpo.slice(0, limite).replace(/\s+\S*$/, "");
  return `${corte}…`;
}

/**
 * Título da página da novena. Duas novenas com o mesmo nome (ex.: Nossa Senhora Auxiliadora e a
 * da Austrália) ganham o qualificador que o campo `santo` traz entre parênteses.
 */
export function tituloNovena({ titulo, santo }: { titulo: string; santo: string }): string {
  const qualificador = /\(([^)]+)\)/.exec(santo)?.[1];
  return qualificador && !titulo.includes(qualificador) ? `${titulo} (${qualificador})` : titulo;
}

/** Descrição de uma oração: começa pelo nome, para que orações que abrem com o mesmo texto não repitam a descrição. */
export function descricaoOracao(titulo: string, texto: string): string {
  return cortar(`${titulo}: ${texto}`, LIMITE_DESCRICAO);
}

/** Descrição de um capítulo da Bíblia com o começo do próprio texto, em vez de uma frase igual em todos os capítulos. */
export function descricaoCapituloBiblia(livro: string, capitulo: number | string, versiculos: string[]): string {
  // O asterisco marca nota de rodapé na tradução; não faz sentido no resumo.
  const inicio = compactar(versiculos.slice(0, 3).join(" ").replace(/\*/g, ""));
  if (!inicio) return `Leia o capítulo ${capitulo} do livro de ${livro} na Bíblia Sagrada, tradução Ave Maria.`;
  return cortar(`${livro} ${capitulo}: ${inicio}`, LIMITE_DESCRICAO);
}

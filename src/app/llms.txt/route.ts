import { siteConfig } from "@/config/site";

export const revalidate = 604800;

const u = (caminho: string) => `${siteConfig.url}${caminho}`;

/**
 * llms.txt: resumo do site para assistentes de IA (ChatGPT, Claude, Perplexity etc.) saberem o que
 * há aqui e onde. É uma convenção nova e opcional; não substitui sitemap nem robots.txt.
 */
export function GET() {
  const texto = `# ${siteConfig.name}

> ${siteConfig.description} Conteúdo gratuito, em português do Brasil, para a vida de oração e de estudo da fé católica.

## Liturgia e calendário
- [Liturgia diária](${u("/liturgia")}): leituras, salmo e Evangelho do dia, com calendário para outras datas.
- [Calendário litúrgico](${u("/calendario")}): festas, solenidades e tempos litúrgicos do ano.
- [Santos](${u("/santos")}): mais de 700 santos e beatos, com festa, padroados e biografia resumida.

## Bíblia e Catecismo
- [Bíblia Sagrada](${u("/biblia")}): tradução Ave Maria, 73 livros, com busca por palavra e referência.
- [Planos de leitura](${u("/biblia/planos")}): Bíblia em um ano, Novo Testamento em 90 dias e planos personalizados.
- [Catecismo da Igreja Católica](${u("/catecismo")}): texto completo, com busca por tema ou parágrafo.

## Oração e devoção
- [Orações católicas](${u("/oracoes")}): as principais orações, por categoria.
- [Santo Rosário](${u("/rosario")}): o terço guiado, com os mistérios do dia.
- [Novenas](${u("/novenas")}): mais de cem novenas completas, com datas e acompanhamento dia a dia.
- [Exame de consciência](${u("/confissao")}): preparação para a Confissão.

## Formação
- [Catequese](${u("/catequese")}): sacramentos, doutrina, festas e tempos litúrgicos.
- [Guia prático](${u("/guia")}): requisitos e passo a passo para os sacramentos.
- [Notícias](${u("/noticias")}): notícias da Igreja.

## Mapa do site
- [Sitemap](${u("/sitemap.xml")})
`;
  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

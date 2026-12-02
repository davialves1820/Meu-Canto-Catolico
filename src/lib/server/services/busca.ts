import oracoesData from "@/data/oracoes.json";

import { PAGINAS_BUSCA } from "@/config/paginasBusca";
import { Oracao } from "@/types/oracao";
import { ResultadoBusca } from "@/types/busca";
import { getSantos } from "./santos";
import { buscarNovenas as pesquisarNovenas } from "./novenas";
import { pesquisarBiblia } from "./biblia";
import { pesquisarCatecismo } from "./catecismo";

const TODAS_ORACOES = (oracoesData as { oracoes: Oracao[] }).oracoes;
const LIMITE_POR_CATEGORIA = 5;

// H\u00edfen vira espa\u00e7o: "salve rainha" encontra "Salve-Rainha".
function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/-/g, " ");
}

function buscarPaginas(q: string): ResultadoBusca[] {
  return PAGINAS_BUSCA.filter(
    (p) =>
      normalizar(p.titulo).includes(q) ||
      normalizar(p.descricao).includes(q) ||
      (p.palavrasChave ?? []).some((termo) => normalizar(termo).includes(q))
  )
    .slice(0, LIMITE_POR_CATEGORIA)
    .map((p) => ({ tipo: "pagina" as const, titulo: p.titulo, descricao: p.descricao, href: p.href }));
}

async function buscarSantos(query: string): Promise<ResultadoBusca[]> {
  const { santos } = await getSantos({ busca: query, porPagina: LIMITE_POR_CATEGORIA });
  return santos.map((s) => ({
    tipo: "santo" as const,
    titulo: s.nome,
    descricao: s.data_festa ? `Santo — festa em ${s.data_festa}` : "Santo",
    href: `/santos/${s.slug}`,
  }));
}

async function buscarNovenas(query: string): Promise<ResultadoBusca[]> {
  const novenas = await pesquisarNovenas(query, LIMITE_POR_CATEGORIA);
  return novenas.map((n) => ({
    tipo: "novena" as const,
    titulo: n.titulo,
    descricao: `Novena — ${n.versoes[0].dias.length} dias`,
    href: `/novenas/${n.slug}`,
  }));
}

function buscarOracoes(q: string): ResultadoBusca[] {
  const encontradas = TODAS_ORACOES.filter((o) => normalizar(o.titulo).includes(q)).slice(0, LIMITE_POR_CATEGORIA);

  return encontradas.map((oracao) => ({
    tipo: "oracao" as const,
    titulo: oracao.titulo,
    descricao: `Oração — ${oracao.categoria}`,
    href: `/oracoes/${oracao.slug}`,
  }));
}

async function buscarBiblia(query: string): Promise<ResultadoBusca[]> {
  // Full-text scan em ~31k versículos — só compensa com termos a partir de 3 letras.
  if (query.trim().length < 3) return [];

  const versiculos = await pesquisarBiblia(query);
  return versiculos.slice(0, LIMITE_POR_CATEGORIA).map((v) => ({
    tipo: "biblia" as const,
    titulo: `${v.book} ${v.chapter},${v.verse}`,
    descricao: v.text,
    href: `/biblia/${encodeURIComponent(v.book)}/${v.chapter}?v=${v.verse}`,
  }));
}

async function buscarCatecismo(query: string): Promise<ResultadoBusca[]> {
  // Mesmo critério da Bíblia: o serviço já ignora termos curtos (exceto números de parágrafo)
  const paragrafos = await pesquisarCatecismo(query);
  return paragrafos.slice(0, LIMITE_POR_CATEGORIA).map((p) => ({
    tipo: "catecismo" as const,
    titulo: `Catecismo §${p.numero}`,
    descricao: p.trecho,
    href: `/catecismo/${p.slug}?p=${p.numero}`,
  }));
}

export async function buscaGlobal(query: string): Promise<ResultadoBusca[]> {
  const q = normalizar(query.trim());
  if (!q) return [];

  const [paginas, santos, novenas, oracoes, biblia, catecismo] = await Promise.all([
    Promise.resolve(buscarPaginas(q)),
    buscarSantos(query),
    buscarNovenas(query),
    Promise.resolve(buscarOracoes(q)),
    buscarBiblia(query),
    buscarCatecismo(query),
  ]);

  return [...paginas, ...santos, ...novenas, ...oracoes, ...biblia, ...catecismo];
}

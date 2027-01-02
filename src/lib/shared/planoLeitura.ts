import { diaValido } from "./historico";
import { referenciaBiblia, type LivroCatalogo } from "./leitura";

/**
 * Planos de leitura da Bíblia: uma lista fixa de capítulos repartida igualmente pelos dias do
 * plano. Tudo puro (sem banco nem rede); o progresso fica num estado pequeno e compacto.
 */

export interface LivroDoPlano extends LivroCatalogo {
  /** Novo Testamento? */
  nt: boolean;
}

export interface CapituloDoPlano {
  livro: string;
  nome: string;
  capitulo: number;
}

export interface DefinicaoPlano {
  slug: string;
  nome: string;
  descricao: string;
  dias: number;
  escolher: (livros: LivroDoPlano[]) => LivroDoPlano[];
}

export const PLANOS: DefinicaoPlano[] = [
  {
    slug: "biblia-em-um-ano",
    nome: "Bíblia em um ano",
    descricao: "A Bíblia inteira, do Gênesis ao Apocalipse, em 365 dias.",
    dias: 365,
    escolher: (livros) => livros,
  },
  {
    slug: "novo-testamento-90-dias",
    nome: "Novo Testamento em 90 dias",
    descricao: "Do Evangelho de Mateus ao Apocalipse, em três meses.",
    dias: 90,
    escolher: (livros) => livros.filter((l) => l.nt),
  },
  {
    slug: "evangelhos-30-dias",
    nome: "Os quatro Evangelhos em 30 dias",
    descricao: "Mateus, Marcos, Lucas e João em um mês.",
    dias: 30,
    // Os quatro primeiros livros do Novo Testamento.
    escolher: (livros) => livros.filter((l) => l.nt).slice(0, 4),
  },
];

export const planoPorSlug = (slug: string) => PLANOS.find((p) => p.slug === slug) ?? null;

/** Plano montado pela própria pessoa: livros e prazo escolhidos por ela, guardados no estado. */
export const PLANO_PERSONALIZADO = "personalizado";
export const DIAS_MAXIMO_PERSONALIZADO = 1_000;
export const NOME_MAXIMO_PERSONALIZADO = 60;

/** Todos os capítulos do plano, na ordem de leitura. */
export function capitulosDoPlano(plano: DefinicaoPlano, livros: LivroDoPlano[]): CapituloDoPlano[] {
  return plano
    .escolher(livros)
    .flatMap((l) => l.capitulos.map((capitulo) => ({ livro: l.slug, nome: l.nome, capitulo })));
}

/** Posições (0-based) dos capítulos do dia `dia` (1-based): a lista é repartida por igual entre os dias. */
export function faixaDoDia(total: number, dias: number, dia: number): [number, number] {
  if (dia < 1 || dia > dias) return [0, 0];
  return [Math.floor(((dia - 1) * total) / dias), Math.floor((dia * total) / dias)];
}

/** Dia do plano em `hoje` (1 = o dia em que começou); 0 se ainda não começou. Passa de `dias` quando atrasou. */
export function diaDoPlano(inicio: string, hoje: string): number {
  if (hoje < inicio) return 0;
  const ms = Date.parse(`${hoje}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`);
  return Math.round(ms / 86_400_000) + 1;
}

// --- Estado guardado -------------------------------------------------------------------

export interface EstadoPlano {
  /** Slug de um plano pronto, ou "personalizado". */
  plano: string;
  /** Só no plano personalizado: nome dado pela pessoa. */
  nome?: string;
  /** Só no plano personalizado: slugs dos livros escolhidos (a ordem de leitura é a da Bíblia). */
  livros?: string[];
  /** Só no plano personalizado: em quantos dias concluir. */
  dias?: number;
  /** AAAA-MM-DD em que a pessoa começou. */
  inicio: string;
  /** Posições lidas, em intervalos: "0-14,20,22-30". Compacto para caber no limite do progresso. */
  lidos: string;
}

const PADRAO_LIDOS = /^(\d{1,4}(-\d{1,4})?)(,\d{1,4}(-\d{1,4})?)*$/;

export function lidosParaConjunto(lidos: string): Set<number> {
  const conjunto = new Set<number>();
  if (!PADRAO_LIDOS.test(lidos)) return conjunto;
  for (const parte of lidos.split(",")) {
    const [a, b] = parte.split("-").map(Number);
    for (let i = a; i <= (b ?? a); i++) conjunto.add(i);
  }
  return conjunto;
}

export function conjuntoParaLidos(conjunto: ReadonlySet<number>): string {
  const ordenados = [...conjunto].sort((a, b) => a - b);
  const partes: string[] = [];
  for (let i = 0; i < ordenados.length; ) {
    let j = i;
    while (j + 1 < ordenados.length && ordenados[j + 1] === ordenados[j] + 1) j++;
    partes.push(j === i ? `${ordenados[i]}` : `${ordenados[i]}-${ordenados[j]}`);
    i = j + 1;
  }
  return partes.join(",");
}

const PADRAO_SLUG_LIVRO = /^[a-z0-9-]{1,40}$/;

function limparNome(bruto: unknown): string | null {
  if (typeof bruto !== "string") return null;
  const nome = bruto.replace(/[\u0000-\u001f]/g, " ").trim();
  return nome.length >= 1 && nome.length <= NOME_MAXIMO_PERSONALIZADO ? nome : null;
}

function livrosValidos(bruto: unknown): string[] | null {
  if (!Array.isArray(bruto) || bruto.length === 0 || bruto.length > 80) return null;
  if (!bruto.every((l) => typeof l === "string" && PADRAO_SLUG_LIVRO.test(l))) return null;
  return [...new Set(bruto as string[])];
}

const diasValidos = (d: unknown): d is number =>
  typeof d === "number" && Number.isInteger(d) && d >= 1 && d <= DIAS_MAXIMO_PERSONALIZADO;

/** O que veio do navegador ou da conta, só se for um estado válido de um plano que existe. */
export function normalizarEstado(bruto: unknown): EstadoPlano | null {
  if (!bruto || typeof bruto !== "object") return null;
  const { plano, inicio, lidos, nome, livros, dias } = bruto as Record<string, unknown>;
  if (typeof plano !== "string" || !diaValido(inicio)) return null;
  const texto = typeof lidos === "string" && (lidos === "" || PADRAO_LIDOS.test(lidos)) ? lidos : "";

  if (plano === PLANO_PERSONALIZADO) {
    const nomeLimpo = limparNome(nome);
    const livrosLimpos = livrosValidos(livros);
    if (!nomeLimpo || !livrosLimpos || !diasValidos(dias)) return null;
    return { plano, inicio, lidos: texto, nome: nomeLimpo, livros: livrosLimpos, dias };
  }

  if (!planoPorSlug(plano)) return null;
  return { plano, inicio, lidos: texto };
}

/** Dados de `plano-biblia` aceitos pelo servidor (mesmas regras, sem depender de o plano existir no cliente). */
export function estadoPlanoValido(dados: unknown): boolean {
  if (!dados || typeof dados !== "object") return false;
  const { plano, inicio, lidos, nome, livros, dias } = dados as Record<string, unknown>;
  const base =
    typeof plano === "string" &&
    /^[a-z0-9-]{1,40}$/.test(plano) &&
    diaValido(inicio) &&
    typeof lidos === "string" &&
    lidos.length <= 4_000 &&
    (lidos === "" || PADRAO_LIDOS.test(lidos));
  if (!base) return false;
  if (plano === PLANO_PERSONALIZADO) return !!limparNome(nome) && !!livrosValidos(livros) && diasValidos(dias);
  return nome === undefined && livros === undefined && dias === undefined;
}

/** Definição do plano em andamento: um dos prontos ou o personalizado montado a partir do estado. */
export function definicaoDoEstado(estado: EstadoPlano): DefinicaoPlano | null {
  if (estado.plano !== PLANO_PERSONALIZADO) return planoPorSlug(estado.plano);
  if (!estado.livros || !estado.dias || !estado.nome) return null;
  const escolhidos = new Set(estado.livros);
  return {
    slug: PLANO_PERSONALIZADO,
    nome: estado.nome,
    descricao: "Plano personalizado.",
    dias: estado.dias,
    escolher: (livros) => livros.filter((l) => escolhidos.has(l.slug)),
  };
}

export function criarEstadoPersonalizado(
  dados: { nome: string; livros: string[]; dias: number },
  inicio: string
): EstadoPlano | null {
  return normalizarEstado({ plano: PLANO_PERSONALIZADO, inicio, lidos: "", ...dados });
}

/** Em quantos dias se lê `total` capítulos no ritmo de `porDia` (no mínimo 1 dia). */
export const diasParaRitmo = (total: number, porDia: number) => Math.max(1, Math.ceil(total / Math.max(1, porDia)));

export function alternarLidoNoEstado(estado: EstadoPlano, posicao: number): EstadoPlano {
  const conjunto = lidosParaConjunto(estado.lidos);
  if (conjunto.has(posicao)) conjunto.delete(posicao);
  else conjunto.add(posicao);
  return { ...estado, lidos: conjuntoParaLidos(conjunto) };
}

/** Une dois estados do mesmo plano (lidos de ambos, início mais antigo); o outro plano vale o mais recente. */
export function mesclarEstados(a: EstadoPlano, aMaisRecente: boolean, b: EstadoPlano): EstadoPlano {
  const mesmoPlano = a.plano === b.plano && a.livros?.join(",") === b.livros?.join(",") && a.dias === b.dias;
  if (!mesmoPlano) return aMaisRecente ? a : b;
  const lidos = new Set([...lidosParaConjunto(a.lidos), ...lidosParaConjunto(b.lidos)]);
  return { ...a, inicio: a.inicio < b.inicio ? a.inicio : b.inicio, lidos: conjuntoParaLidos(lidos) };
}

/** Marca de uma vez várias posições (ex.: o que a pessoa leu pelo leitor da Bíblia). Devolve o mesmo estado se nada mudou. */
export function marcarVariosNoEstado(estado: EstadoPlano, posicoes: number[]): EstadoPlano {
  const conjunto = lidosParaConjunto(estado.lidos);
  const antes = conjunto.size;
  posicoes.forEach((p) => conjunto.add(p));
  return conjunto.size === antes ? estado : { ...estado, lidos: conjuntoParaLidos(conjunto) };
}

/** Posições do plano cujos capítulos aparecem no histórico de leitura (referências "biblia:livro:cap"). */
export function posicoesLidasNoHistorico(capitulos: CapituloDoPlano[], referencias: ReadonlySet<string>): number[] {
  const posicoes: number[] = [];
  capitulos.forEach((c, i) => {
    if (referencias.has(referenciaBiblia(c.livro, c.capitulo))) posicoes.push(i);
  });
  return posicoes;
}

// --- Resumo para a tela --------------------------------------------------------------------

export interface ItemDoDia extends CapituloDoPlano {
  posicao: number;
  lido: boolean;
  referencia: string;
}

export interface ResumoPlano {
  total: number;
  lidos: number;
  /** Dia atual do plano (1..dias), limitado ao último. */
  dia: number;
  dias: number;
  naoComecou: boolean;
  /** O prazo do plano passou e ainda há capítulos por ler. */
  passouDoPrazo: boolean;
  concluido: boolean;
  /** Capítulos de dias anteriores ainda não lidos. */
  atrasados: number;
  hoje: ItemDoDia[];
  /** Os atrasados mais antigos primeiro (para "pôr a leitura em dia"). */
  pendentes: ItemDoDia[];
}

export function resumirPlano(
  plano: DefinicaoPlano,
  capitulos: CapituloDoPlano[],
  estado: EstadoPlano,
  hoje: string
): ResumoPlano {
  const total = capitulos.length;
  const lidosSet = lidosParaConjunto(estado.lidos);
  const lidos = [...lidosSet].filter((p) => p < total).length;
  const diaBruto = diaDoPlano(estado.inicio, hoje);
  const dia = Math.min(Math.max(diaBruto, 1), plano.dias);

  const item = (posicao: number): ItemDoDia => ({
    ...capitulos[posicao],
    posicao,
    lido: lidosSet.has(posicao),
    referencia: referenciaBiblia(capitulos[posicao].livro, capitulos[posicao].capitulo),
  });

  const [de, ate] = diaBruto === 0 ? [0, 0] : faixaDoDia(total, plano.dias, dia);
  const hojeItens = Array.from({ length: ate - de }, (_, i) => item(de + i));

  const pendentes: ItemDoDia[] = [];
  for (let p = 0; p < de; p++) if (!lidosSet.has(p)) pendentes.push(item(p));

  return {
    total,
    lidos,
    dia,
    dias: plano.dias,
    naoComecou: diaBruto === 0,
    passouDoPrazo: diaBruto > plano.dias && lidos < total,
    concluido: lidos >= total,
    atrasados: pendentes.length,
    hoje: hojeItens,
    pendentes,
  };
}

import {
  diaValido,
  formatarDia,
  inicioDaSemana,
  somarDias,
  type ProgressoMeta,
} from "./historico";

/**
 * Regras do histórico e das metas de leitura, sem banco nem rede. Reaproveita as datas e o
 * formato de progresso do histórico de oração (dia no fuso do usuário, semana de domingo a sábado).
 */

export const TIPOS_LEITURA = ["biblia", "catecismo", "liturgia", "santo"] as const;
export type TipoLeitura = (typeof TIPOS_LEITURA)[number];

export const ROTULO_LEITURA: Record<TipoLeitura, string> = {
  biblia: "Bíblia",
  catecismo: "Catecismo",
  liturgia: "Liturgia Diária",
  santo: "Santoral",
};

/** Como a meta fala de uma unidade de cada conteúdo, ex.: "3 capítulos da Bíblia por dia". */
export const UNIDADE_LEITURA: Record<TipoLeitura, { singular: string; plural: string; de: string }> = {
  biblia: { singular: "capítulo", plural: "capítulos", de: "da Bíblia" },
  catecismo: { singular: "capítulo", plural: "capítulos", de: "do Catecismo" },
  liturgia: { singular: "liturgia", plural: "liturgias", de: "" },
  santo: { singular: "santo", plural: "santos", de: "" },
};

export const FREQUENCIAS_LEITURA = ["diaria", "semanal", "prazo"] as const;
export type FrequenciaLeitura = (typeof FREQUENCIAS_LEITURA)[number];

export const LIMITES_LEITURA = {
  /** Por dia ou por semana. */
  quantidadeMaxima: 100,
  /** Concluir um livro (ou a Bíblia toda, 1.334 capítulos) até uma data. */
  quantidadePrazoMaxima: 1_500,
  metasPorUsuario: 20,
} as const;

export const ehTipoLeitura = (v: unknown): v is TipoLeitura =>
  typeof v === "string" && (TIPOS_LEITURA as readonly string[]).includes(v);

export const ehFrequenciaLeitura = (v: unknown): v is FrequenciaLeitura =>
  typeof v === "string" && (FREQUENCIAS_LEITURA as readonly string[]).includes(v);

// --- Identificação do que foi lido ---------------------------------------------------

/** "1 Reis" → "1-reis"; "Cântico dos Cânticos" → "cantico-dos-canticos". */
export function slugLivro(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const referenciaBiblia = (livroSlug: string, capitulo: number) => `biblia:${livroSlug}:${capitulo}`;
export const referenciaCatecismo = (capituloSlug: string) => `catecismo:${capituloSlug}`;
export const referenciaLiturgia = (dia: string) => `liturgia:${dia}`;
export const referenciaSanto = (slug: string) => `santo:${slug}`;

/** "biblia:joao:3" → { livro: "joao", capitulo: 3 }; null se não for desse formato. */
export function lerReferenciaBiblia(referencia: string): { livro: string; capitulo: number } | null {
  const m = /^biblia:([a-z0-9-]+):(\d{1,3})$/.exec(referencia);
  return m ? { livro: m[1], capitulo: Number(m[2]) } : null;
}

// --- Continuar lendo ------------------------------------------------------------------

export interface LivroCatalogo {
  slug: string;
  nome: string;
  /** Números dos capítulos, na ordem. */
  capitulos: number[];
}

/** O capítulo seguinte da Bíblia: o próximo do livro ou o primeiro do livro seguinte. null no fim. */
export function proximoCapituloBiblia(
  catalogo: LivroCatalogo[],
  livroSlug: string,
  capitulo: number
): { livro: LivroCatalogo; capitulo: number } | null {
  const i = catalogo.findIndex((l) => l.slug === livroSlug);
  if (i === -1) return null;
  const livro = catalogo[i];
  const seguinte = livro.capitulos.find((c) => c > capitulo);
  if (seguinte !== undefined) return { livro, capitulo: seguinte };
  const proximoLivro = catalogo[i + 1];
  return proximoLivro?.capitulos.length ? { livro: proximoLivro, capitulo: proximoLivro.capitulos[0] } : null;
}

/** O item seguinte numa lista ordenada de slugs (capítulos do Catecismo); null no último ou se não achar. */
export function proximoSlug(ordem: string[], atual: string): string | null {
  const i = ordem.indexOf(atual);
  return i === -1 ? null : (ordem[i + 1] ?? null);
}

// --- Metas ---------------------------------------------------------------------------

export interface DadosMetaLeitura {
  tipo: TipoLeitura;
  /** Slug do livro, só para a Bíblia; null = qualquer livro. */
  livro: string | null;
  quantidade: number;
  frequencia: FrequenciaLeitura;
  inicio: string;
  /** Obrigatório no prazo; opcional nas metas por dia ou semana. */
  fim: string | null;
}

/**
 * Mensagem de erro (para o usuário) ou null. `hoje` (AAAA-MM-DD no fuso do usuário) só é
 * passado ao criar a meta ou mudar o prazo: aí o prazo não pode estar no passado.
 */
export function validarMetaLeitura(meta: DadosMetaLeitura, hoje?: string): string | null {
  if (!ehTipoLeitura(meta.tipo)) return "Escolha o conteúdo.";
  if (!ehFrequenciaLeitura(meta.frequencia)) return "Escolha a frequência.";
  if (meta.livro !== null && (meta.tipo !== "biblia" || !/^[a-z0-9-]{1,60}$/.test(meta.livro))) {
    return "Só a Bíblia pode ter um livro específico.";
  }
  const maxima = meta.frequencia === "prazo" ? LIMITES_LEITURA.quantidadePrazoMaxima : LIMITES_LEITURA.quantidadeMaxima;
  if (!Number.isInteger(meta.quantidade) || meta.quantidade < 1) return "A quantidade deve ser pelo menos 1.";
  if (meta.quantidade > maxima) return `A quantidade máxima é ${maxima}.`;
  if (!diaValido(meta.inicio)) return "Data de início inválida.";
  if (meta.fim !== null && !diaValido(meta.fim)) return "Data final inválida.";
  if (meta.frequencia === "prazo") {
    if (meta.tipo !== "biblia") return "Metas com prazo existem só para a Bíblia.";
    if (meta.fim === null) return "Informe até quando você quer concluir.";
  }
  if (meta.fim !== null && meta.fim < meta.inicio) return "A data final não pode ser anterior à inicial.";
  if (hoje && meta.fim !== null && meta.fim < hoje) return "O prazo não pode estar no passado.";
  return null;
}

export interface RegistroLeitura {
  tipo: string;
  referencia: string;
  grupo: string | null;
  dia: string;
}

/**
 * Quanto da meta foi lido no período. Conta itens **distintos** (capítulos, não leituras): reler o
 * mesmo capítulo não soma de novo, nem no mesmo dia nem numa meta de concluir um livro.
 * Meta por dia ou semana olha o dia ou a semana atual; meta com prazo olha do início ao prazo.
 */
export function calcularProgressoLeitura(meta: DadosMetaLeitura, registros: RegistroLeitura[], hoje: string): ProgressoMeta {
  const prazo = meta.frequencia === "prazo";
  const vazio = { feito: 0, alvo: meta.quantidade, concluida: false, percentual: 0, periodo: null };
  if (hoje < meta.inicio) return { ...vazio, situacao: "futura" };
  if (!prazo && meta.fim !== null && hoje > meta.fim) return { ...vazio, situacao: "encerrada" };

  let de: string;
  let ate: string;
  if (prazo) {
    de = meta.inicio;
    ate = meta.fim ?? hoje;
  } else {
    de = meta.frequencia === "diaria" ? hoje : inicioDaSemana(hoje);
    ate = meta.frequencia === "diaria" ? hoje : somarDias(de, 6);
    if (de < meta.inicio) de = meta.inicio;
    if (meta.fim !== null && meta.fim < ate) ate = meta.fim;
  }

  const lidos = new Set(
    registros
      .filter(
        (r) =>
          r.tipo === meta.tipo &&
          (meta.livro === null || r.grupo === meta.livro) &&
          r.dia >= de &&
          r.dia <= ate
      )
      .map((r) => r.referencia)
  );
  const feito = lidos.size;
  const encerrada = prazo && meta.fim !== null && hoje > meta.fim;
  return {
    feito,
    alvo: meta.quantidade,
    concluida: feito >= meta.quantidade,
    percentual: Math.min(100, Math.round((feito / meta.quantidade) * 100)),
    periodo: { de, ate },
    situacao: encerrada ? "encerrada" : "andamento",
  };
}

/** "3 capítulos da Bíblia por dia", "2 capítulos de João por semana", "Ler João até 31/01/2027". */
export function descreverMetaLeitura(
  meta: Pick<DadosMetaLeitura, "tipo" | "quantidade" | "frequencia" | "fim">,
  nomeLivro?: string | null
): string {
  if (meta.frequencia === "prazo") {
    return `Ler ${nomeLivro ?? "a Bíblia"} até ${meta.fim ? formatarDia(meta.fim) : "—"}`;
  }
  const u = UNIDADE_LEITURA[meta.tipo];
  const unidade = meta.quantidade === 1 ? u.singular : u.plural;
  const de = nomeLivro ? `de ${nomeLivro}` : u.de;
  return `${meta.quantidade} ${unidade}${de ? ` ${de}` : ""} por ${meta.frequencia === "diaria" ? "dia" : "semana"}`;
}


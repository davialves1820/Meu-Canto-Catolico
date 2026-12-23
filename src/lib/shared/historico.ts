/**
 * Regras do histórico de oração e das metas, sem banco nem rede: usadas pelo servidor
 * (validação, cálculo) e pelo navegador (rótulos, datas).
 *
 * Datas são "AAAA-MM-DD" no fuso do usuário. Guardar o dia já calculado evita que uma oração
 * feita às 23h em Manaus "mude de dia" ao ser lida de outro fuso.
 */

export const TIPOS_ORACAO = ["oracao", "rosario", "novena", "liturgia"] as const;
export type TipoOracao = (typeof TIPOS_ORACAO)[number];

export const ROTULO_TIPO: Record<TipoOracao, string> = {
  oracao: "Oração",
  rosario: "Santo Rosário",
  novena: "Novena",
  liturgia: "Liturgia Diária",
};

/** Como a meta fala de uma unidade de cada tipo, ex.: "1 terço por dia". */
export const UNIDADE_TIPO: Record<TipoOracao, { singular: string; plural: string }> = {
  oracao: { singular: "oração", plural: "orações" },
  rosario: { singular: "terço", plural: "terços" },
  novena: { singular: "dia de novena", plural: "dias de novena" },
  liturgia: { singular: "liturgia", plural: "liturgias" },
};

export const FREQUENCIAS = ["diaria", "semanal"] as const;
export type Frequencia = (typeof FREQUENCIAS)[number];

export const LIMITES = {
  nome: 120,
  anotacao: 500,
  quantidadeMaxima: 100,
  metasPorUsuario: 20,
  /** Cliques repetidos dentro desta janela contam como um único registro. */
  janelaDuplicadoMs: 60_000,
} as const;

export const PADRAO_REFERENCIA = /^[a-z0-9:_-]{1,120}$/;
const PADRAO_DIA = /^\d{4}-\d{2}-\d{2}$/;

export const ehTipo = (valor: unknown): valor is TipoOracao =>
  typeof valor === "string" && (TIPOS_ORACAO as readonly string[]).includes(valor);

export const ehFrequencia = (valor: unknown): valor is Frequencia =>
  typeof valor === "string" && (FREQUENCIAS as readonly string[]).includes(valor);

/** Aceita só nomes de fuso que o Intl conhece (ex.: "America/Sao_Paulo"). */
export function fusoValido(fuso: unknown): fuso is string {
  if (typeof fuso !== "string" || fuso.length === 0 || fuso.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: fuso });
    return true;
  } catch {
    return false;
  }
}

/** "AAAA-MM-DD" de um instante no fuso dado. */
export function diaNoFuso(instante: Date, fuso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: fuso,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instante);
}

/** Dia no calendário, sem fuso: "2026-02-30" e outras datas impossíveis são recusadas. */
export function diaValido(dia: unknown): dia is string {
  if (typeof dia !== "string" || !PADRAO_DIA.test(dia)) return false;
  const [a, m, d] = dia.split("-").map(Number);
  const data = new Date(Date.UTC(a, m - 1, d));
  return data.getUTCFullYear() === a && data.getUTCMonth() === m - 1 && data.getUTCDate() === d;
}

export function somarDias(dia: string, dias: number): string {
  const [a, m, d] = dia.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** A semana começa no domingo, como no calendário litúrgico. */
export function inicioDaSemana(dia: string): string {
  const [a, m, d] = dia.split("-").map(Number);
  const diaDaSemana = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  return somarDias(dia, -diaDaSemana);
}

export interface DadosMeta {
  tipo: TipoOracao;
  quantidade: number;
  frequencia: Frequencia;
  inicio: string;
  fim: string | null;
}

/** Mensagem de erro (para o usuário) ou null se a meta for válida. */
export function validarMeta(meta: DadosMeta): string | null {
  if (!ehTipo(meta.tipo)) return "Escolha o tipo de oração.";
  if (!ehFrequencia(meta.frequencia)) return "Escolha a frequência.";
  if (!Number.isInteger(meta.quantidade) || meta.quantidade < 1) return "A quantidade deve ser pelo menos 1.";
  if (meta.quantidade > LIMITES.quantidadeMaxima) return `A quantidade máxima é ${LIMITES.quantidadeMaxima}.`;
  if (!diaValido(meta.inicio)) return "Data de início inválida.";
  if (meta.fim !== null && !diaValido(meta.fim)) return "Data final inválida.";
  if (meta.fim !== null && meta.fim < meta.inicio) return "A data final não pode ser anterior à inicial.";
  return null;
}

export interface RegistroParaMeta {
  tipo: string;
  dia: string;
}

export interface ProgressoMeta {
  feito: number;
  alvo: number;
  concluida: boolean;
  /** 0 a 100. */
  percentual: number;
  /** Período em que os registros são contados, ou null se a meta ainda não começou / já terminou. */
  periodo: { de: string; ate: string } | null;
  situacao: "andamento" | "futura" | "encerrada";
}

/**
 * Quanto da meta já foi feito no período atual (hoje, para metas diárias; a semana corrente,
 * para as semanais), contando só os registros do mesmo tipo dentro das datas da meta.
 * Sai sempre do histórico: apagar um registro recalcula o progresso, e apagar a meta não toca
 * no histórico.
 */
export function calcularProgresso(meta: DadosMeta, registros: RegistroParaMeta[], hoje: string): ProgressoMeta {
  const vazio = { feito: 0, alvo: meta.quantidade, concluida: false, percentual: 0, periodo: null };
  if (hoje < meta.inicio) return { ...vazio, situacao: "futura" };
  if (meta.fim !== null && hoje > meta.fim) return { ...vazio, situacao: "encerrada" };

  const de = meta.frequencia === "diaria" ? hoje : inicioDaSemana(hoje);
  const ate = meta.frequencia === "diaria" ? hoje : somarDias(de, 6);
  const deEfetivo = de < meta.inicio ? meta.inicio : de;
  const ateEfetivo = meta.fim !== null && meta.fim < ate ? meta.fim : ate;

  const feito = registros.filter((r) => r.tipo === meta.tipo && r.dia >= deEfetivo && r.dia <= ateEfetivo).length;
  const percentual = Math.min(100, Math.round((feito / meta.quantidade) * 100));
  return {
    feito,
    alvo: meta.quantidade,
    concluida: feito >= meta.quantidade,
    percentual,
    periodo: { de: deEfetivo, ate: ateEfetivo },
    situacao: "andamento",
  };
}

/** "1 terço por dia", "5 liturgias por semana". */
export function descreverMeta(meta: Pick<DadosMeta, "tipo" | "quantidade" | "frequencia">): string {
  const unidade = meta.quantidade === 1 ? UNIDADE_TIPO[meta.tipo].singular : UNIDADE_TIPO[meta.tipo].plural;
  return `${meta.quantidade} ${unidade} por ${meta.frequencia === "diaria" ? "dia" : "semana"}`;
}

/** "23/12/2026" a partir de "2026-12-23". */
export function formatarDia(dia: string): string {
  const [a, m, d] = dia.split("-");
  return `${d}/${m}/${a}`;
}

import { diaValido } from "./historico";

/** Planos de leitura que a pessoa terminou: ficam guardados como um pequeno histórico na conta. */
export interface PlanoConcluido {
  plano: string;
  nome: string;
  /** Dia em que começou (AAAA-MM-DD). */
  inicio: string;
  /** Dia em que terminou (AAAA-MM-DD). */
  concluidoEm: string;
  capitulos: number;
}

/** Cabe no limite de tamanho do progresso (8 KB) com folga. */
export const MAXIMO_CONCLUIDOS = 30;

const chave = (p: Pick<PlanoConcluido, "plano" | "inicio">) => `${p.plano}|${p.inicio}`;

function paraConcluido(bruto: unknown): PlanoConcluido | null {
  if (!bruto || typeof bruto !== "object") return null;
  const { plano, nome, inicio, concluidoEm, capitulos } = bruto as Record<string, unknown>;
  if (typeof plano !== "string" || !/^[a-z0-9-]{1,40}$/.test(plano)) return null;
  if (typeof nome !== "string" || nome.trim().length < 1 || nome.length > 60) return null;
  if (!diaValido(inicio) || !diaValido(concluidoEm)) return null;
  if (typeof capitulos !== "number" || !Number.isInteger(capitulos) || capitulos < 1 || capitulos > 2_000) return null;
  return { plano, nome: nome.trim(), inicio, concluidoEm, capitulos };
}

/** Só entradas válidas, sem repetir o mesmo plano iniciado no mesmo dia, as mais recentes primeiro. */
export function normalizarConcluidos(bruto: unknown): PlanoConcluido[] {
  if (!Array.isArray(bruto)) return [];
  const vistos = new Map<string, PlanoConcluido>();
  for (const item of bruto) {
    const c = paraConcluido(item);
    if (c && !vistos.has(chave(c))) vistos.set(chave(c), c);
  }
  return [...vistos.values()]
    .sort((a, b) => b.concluidoEm.localeCompare(a.concluidoEm))
    .slice(0, MAXIMO_CONCLUIDOS);
}

/** Acrescenta uma conclusão; se esse plano (mesmo início) já estava na lista, devolve a mesma lista. */
export function registrarConclusao(lista: readonly PlanoConcluido[], nova: PlanoConcluido): PlanoConcluido[] {
  if (lista.some((p) => chave(p) === chave(nova))) return lista as PlanoConcluido[];
  return normalizarConcluidos([nova, ...lista]);
}

export function concluidosValidos(dados: unknown): boolean {
  return Array.isArray(dados) && dados.length <= MAXIMO_CONCLUIDOS && dados.every((d) => paraConcluido(d) !== null);
}

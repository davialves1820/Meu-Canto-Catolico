/** Regras puras do cache da liturgia e dos alertas (sem banco nem rede, fáceis de testar). */

export const INTERVALO_ALERTA_MS = 12 * 3_600_000;

const DATA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Dia (AAAA-MM-DD) a que a liturgia pedida se refere. Sem data na URL vale o dia de hoje em
 * Brasília; com dia/mês/ano, a data pedida. null se a data não existir no calendário.
 */
export function chaveDoDia(hoje: string, dia?: string, mes?: string, ano?: string): string | null {
  if (!dia || !mes || !ano) return hoje;
  const chave = `${ano.padStart(4, "0")}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
  if (!DATA.test(chave)) return null;
  const d = new Date(`${chave}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== chave ? null : chave;
}

/** Um alerta por período: só repete se o anterior já tem mais que `intervalo`. */
export function deveAlertar(ultimo: Date | null, agora: Date, intervalo = INTERVALO_ALERTA_MS): boolean {
  return !ultimo || agora.getTime() - ultimo.getTime() >= intervalo;
}

import { getSeasonForDate, rotuloSemana, type CorLiturgica, type TempoId } from "./anoLiturgico";

export interface TempoDoDia {
  tempo: TempoId;
  /** Ex.: "Advento", "Tempo Comum". */
  nome: string;
  /** Ex.: "3ª semana"; null onde o tempo não numera semanas (Natal, Tríduo). */
  semana: string | null;
  cor: CorLiturgica;
}

/** Tempo litúrgico do dia (ISO "YYYY-MM-DD"), para o selo do rodapé. */
export function tempoLiturgicoDoDia(dia: string): TempoDoDia {
  const periodo = getSeasonForDate(dia);
  return { tempo: periodo.tempo, nome: periodo.nome, semana: rotuloSemana(dia), cor: periodo.cor };
}

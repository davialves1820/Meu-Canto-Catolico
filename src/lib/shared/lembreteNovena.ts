import { proximoPeriodo, formatarDiaMes } from "./novenas";
import { somarDias } from "./anoLiturgico";
import type { NovenaCalendario } from "@/types/novena";

export interface NovenaQueComeca {
  slug: string;
  inicio: string;
}

/** Novenas cujo primeiro dia é amanhã (em relação a `hoje`, ISO). */
export function novenasQueComecamAmanha(novenas: NovenaCalendario[], hoje: string): NovenaQueComeca[] {
  const amanha = somarDias(hoje, 1);
  const resultado: NovenaQueComeca[] = [];
  for (const novena of novenas) {
    const periodo = proximoPeriodo(novena, hoje);
    if (periodo && periodo.inicio === amanha) resultado.push({ slug: novena.slug, inicio: amanha });
  }
  return resultado;
}

/** Das novenas que começam amanhã, as que a pessoa favoritou e ainda não foi avisada. */
export function lembretesDaPessoa(
  comecam: NovenaQueComeca[],
  favoritos: readonly string[],
  jaEnviados: ReadonlySet<string>,
): NovenaQueComeca[] {
  const favoritas = new Set(favoritos);
  return comecam.filter((n) => favoritas.has(n.slug) && !jaEnviados.has(`${n.slug}|${n.inicio}`));
}

export { formatarDiaMes };

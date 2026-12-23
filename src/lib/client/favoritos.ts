import type { ConfigProgresso, RegistroProgresso } from "@/lib/client/progressoLocal";

/**
 * Favoritos guardados como lista de slugs, no mesmo modelo do progresso das devoções
 * (navegador sem login, conta com login). Santos e novenas podem usar o mesmo mecanismo.
 */
export type TipoFavorito = "oracoes" | "santos" | "novenas";

export const MAXIMO_FAVORITOS = 200;

const PADRAO_SLUG = /^[a-z0-9-]{1,120}$/;

/** Mantém só slugs válidos, sem repetir, na ordem em que foram favoritados. */
export function normalizarFavoritos(bruto: unknown): string[] {
  if (!Array.isArray(bruto)) return [];
  const vistos = new Set<string>();
  for (const item of bruto) {
    if (typeof item === "string" && PADRAO_SLUG.test(item)) vistos.add(item);
    if (vistos.size >= MAXIMO_FAVORITOS) break;
  }
  return [...vistos];
}

/** Adiciona o slug ao fim da lista ou o remove se já estava nela. */
export function alternarFavorito(lista: readonly string[], slug: string): string[] {
  return lista.includes(slug) ? lista.filter((s) => s !== slug) : [...lista, slug].slice(-MAXIMO_FAVORITOS);
}

function mesclarFavoritos(a: RegistroProgresso<string[]>, b: RegistroProgresso<string[]>): string[] {
  return normalizarFavoritos([...a.dados, ...b.dados]);
}

export function configFavoritos(tipo: TipoFavorito): ConfigProgresso<string[]> {
  return {
    chave: `favoritos:${tipo}`,
    base: `favoritos:${tipo}`,
    // Ainda não existia formato anterior: um valor sem "dados" não é nosso.
    converterAntigo: () => null,
    mesclar: mesclarFavoritos,
  };
}

import type { ConfigProgresso, RegistroProgresso } from "@/lib/client/progressoLocal";

/**
 * Favoritos guardados como lista de slugs, no mesmo modelo do progresso das devoções
 * (navegador sem login, conta com login). Santos e novenas podem usar o mesmo mecanismo.
 */
export type TipoFavorito = "oracoes" | "santos" | "novenas";

export const MAXIMO_FAVORITOS = 200;

/** Slugs de orações e novenas usam hífen; os dos santos também usam underscore. */
const PADRAO_SLUG = /^[a-z0-9_-]{1,120}$/;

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

export interface AvisoFavorito {
  tipo: "santo" | "novena";
  slug: string;
  href: string;
  texto: string;
}

interface EntradaAvisos {
  /** Santos cuja festa é hoje. */
  santosDeHoje: { slug: string; nome: string }[];
  /** Novenas em andamento hoje ou que começam em breve, com a frase pronta ("Hoje é o 3º dia"). */
  novenasDoMomento: { slug: string; titulo: string; detalhe: string }[];
}

/** O que, entre o que acontece hoje, é favorito de quem está olhando: "Hoje é a festa de São …". */
export function avisosDeFavoritos(
  { santosDeHoje, novenasDoMomento }: EntradaAvisos,
  santoFavorito: (slug: string) => boolean,
  novenaFavorita: (slug: string) => boolean
): AvisoFavorito[] {
  return [
    ...santosDeHoje
      .filter((s) => santoFavorito(s.slug))
      .map((s) => ({
        tipo: "santo" as const,
        slug: s.slug,
        href: `/santos/${s.slug}`,
        texto: `Hoje é a festa de ${s.nome}`,
      })),
    ...novenasDoMomento
      .filter((n) => novenaFavorita(n.slug))
      .map((n) => ({
        tipo: "novena" as const,
        slug: n.slug,
        href: `/novenas/${n.slug}`,
        texto: `${n.titulo}: ${n.detalhe}`,
      })),
  ];
}

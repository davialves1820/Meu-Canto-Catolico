"use client";

import { useCallback, useMemo, useState } from "react";
import { useProgressoSincronizado } from "@/lib/client/hooks/utils/useProgressoSincronizado";
import {
  alternarFavorito,
  configFavoritos,
  normalizarFavoritos,
  type TipoFavorito,
} from "@/lib/client/favoritos";

/**
 * Favoritos de um tipo (orações, santos, novenas). Ficam no navegador e, com login,
 * também na conta; o que foi favoritado sem login é juntado ao entrar.
 * Use uma instância por tela e repasse aos componentes filhos.
 */
export function useFavoritos(tipo: TipoFavorito) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const config = useMemo(() => configFavoritos(tipo), [tipo]);

  const { pronto, gravar } = useProgressoSincronizado(config, (registro) =>
    setSlugs(normalizarFavoritos(registro?.dados))
  );

  const conjunto = useMemo(() => new Set(slugs), [slugs]);

  const alternar = useCallback(
    (slug: string) => {
      const novo = alternarFavorito(slugs, slug);
      setSlugs(novo);
      gravar(novo);
    },
    [slugs, gravar]
  );

  return { favoritos: slugs, ehFavorito: (slug: string) => conjunto.has(slug), alternar, pronto };
}

export type Favoritos = ReturnType<typeof useFavoritos>;

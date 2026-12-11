"use client";

import { useEffect } from "react";

export const CHAVE_PROGRESSO_CATECISMO = "progresso-catecismo";

/** Guarda o último capítulo do Catecismo aberto, para o "Continuar leitura" da home. */
export function useProgressoCatecismo(slug: string, titulo: string) {
  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_PROGRESSO_CATECISMO, JSON.stringify({ slug, titulo, dataHora: Date.now() }));
    } catch {
      // armazenamento indisponível: só não haverá atalho na home
    }
  }, [slug, titulo]);
}

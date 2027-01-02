"use client";

import { useCallback, useState } from "react";
import { useProgressoSincronizado } from "@/lib/client/hooks/utils/useProgressoSincronizado";
import type { ConfigProgresso } from "@/lib/client/progressoLocal";
import { normalizarConcluidos, registrarConclusao, type PlanoConcluido } from "@/lib/shared/planosConcluidos";

export const configPlanosConcluidos: ConfigProgresso<PlanoConcluido[]> = {
  chave: "planos-concluidos",
  base: "planos-concluidos",
  converterAntigo: () => null,
  mesclar: (a, b) => normalizarConcluidos([...normalizarConcluidos(a.dados), ...normalizarConcluidos(b.dados)]),
};

/** Planos de leitura concluídos: no navegador e, com login, na conta. */
export function usePlanosConcluidos() {
  const [lista, setLista] = useState<PlanoConcluido[]>([]);
  const { pronto, gravar } = useProgressoSincronizado(configPlanosConcluidos, (registro) =>
    setLista(normalizarConcluidos(registro?.dados))
  );

  const registrar = useCallback(
    (nova: PlanoConcluido) => {
      setLista((atual) => {
        const novo = registrarConclusao(atual, nova);
        if (novo !== atual) gravar(novo);
        return novo;
      });
    },
    [gravar]
  );

  return { concluidos: lista, pronto, registrar };
}

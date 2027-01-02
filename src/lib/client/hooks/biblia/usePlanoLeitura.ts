"use client";

import { useCallback, useMemo, useState } from "react";
import { useProgressoSincronizado } from "@/lib/client/hooks/utils/useProgressoSincronizado";
import type { ConfigProgresso } from "@/lib/client/progressoLocal";
import {
  alternarLidoNoEstado,
  mesclarEstados,
  normalizarEstado,
  type EstadoPlano,
} from "@/lib/shared/planoLeitura";

const PLANO_ENCERRADO = "encerrado";

/** O plano não tinha formato anterior ao dono: só aceitamos o atual. */
export const configPlanoLeitura: ConfigProgresso<EstadoPlano> = {
  chave: "plano-biblia",
  base: "plano-biblia",
  converterAntigo: () => null,
  mesclar: (a, b) => {
    const ea = normalizarEstado(a.dados);
    const eb = normalizarEstado(b.dados);
    if (!ea || !eb) return ea ?? eb ?? a.dados;
    return mesclarEstados(ea, a.atualizadoEm >= b.atualizadoEm, eb);
  },
};

/** Plano de leitura em andamento (um por pessoa): fica no navegador e, com login, na conta. */
export function usePlanoLeitura() {
  const [estado, setEstado] = useState<EstadoPlano | null>(null);
  const config = useMemo(() => configPlanoLeitura, []);

  const { pronto, gravar } = useProgressoSincronizado(config, (registro) =>
    setEstado(normalizarEstado(registro?.dados))
  );

  const iniciar = useCallback(
    (plano: string, inicio: string) => {
      const novo: EstadoPlano = { plano, inicio, lidos: "" };
      setEstado(novo);
      gravar(novo);
    },
    [gravar]
  );

  const alternarLido = useCallback(
    (posicao: number) => {
      if (!estado) return;
      const novo = alternarLidoNoEstado(estado, posicao);
      setEstado(novo);
      gravar(novo);
    },
    [estado, gravar]
  );

  /**
   * Abandona o plano. O servidor só aceita estados válidos, então em vez de apagar gravamos um
   * estado "encerrado" (plano que não existe), que `normalizarEstado` trata como sem plano.
   */
  const abandonar = useCallback(
    (hoje: string) => {
      setEstado(null);
      gravar({ plano: PLANO_ENCERRADO, inicio: hoje, lidos: "" });
    },
    [gravar]
  );

  return { estado, pronto, iniciar, alternarLido, abandonar };
}

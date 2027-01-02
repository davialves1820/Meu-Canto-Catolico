"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { usePlanosConcluidos } from "./usePlanosConcluidos";
import { hojeEmBrasilia } from "@/lib/shared/novenas";
import { lidosParaConjunto } from "@/lib/shared/planoLeitura";
import { useProgressoSincronizado } from "@/lib/client/hooks/utils/useProgressoSincronizado";
import { listarLeituras } from "@/lib/client/leituraApi";
import type { ConfigProgresso } from "@/lib/client/progressoLocal";
import {
  alternarLidoNoEstado,
  capitulosDoPlano,
  criarEstadoPersonalizado,
  definicaoDoEstado,
  marcarVariosNoEstado,
  mesclarEstados,
  normalizarEstado,
  planoPorSlug,
  posicoesLidasNoHistorico,
  type EstadoPlano,
  type LivroDoPlano,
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

/**
 * Plano de leitura em andamento (um por pessoa): fica no navegador e, com login, na conta.
 * Quem tem conta também vê como lido o que leu pelo leitor da Bíblia ("Marcar como lido"),
 * porque o histórico de leitura é conferido ao abrir.
 */
export function usePlanoLeitura(livros: LivroDoPlano[]) {
  const { status } = useSession();
  const [estado, setEstado] = useState<EstadoPlano | null>(null);

  const { pronto, gravar } = useProgressoSincronizado(configPlanoLeitura, (registro) =>
    setEstado(normalizarEstado(registro?.dados))
  );

  const { registrar, pronto: concluidosProntos } = usePlanosConcluidos();

  const definicao = useMemo(() => (estado ? definicaoDoEstado(estado) : null), [estado]);
  const capitulos = useMemo(() => (definicao ? capitulosDoPlano(definicao, livros) : []), [definicao, livros]);

  // Identifica o plano em andamento; só muda ao começar outro, não a cada capítulo marcado.
  const idPlano = estado ? `${estado.plano}|${estado.inicio}|${estado.livros?.join(",") ?? ""}|${estado.dias ?? ""}` : null;
  const inicio = estado?.inicio;

  const marcarVarios = useCallback(
    (posicoes: number[]) => {
      setEstado((atual) => {
        if (!atual) return atual;
        const novo = marcarVariosNoEstado(atual, posicoes);
        if (novo !== atual) gravar(novo);
        return novo;
      });
    },
    [gravar]
  );

  useEffect(() => {
    if (!pronto || status !== "authenticated" || !idPlano || !inicio || capitulos.length === 0) return;
    let cancelado = false;
    listarLeituras({ tipo: "biblia", de: inicio })
      .then(({ registros }) => {
        if (cancelado) return;
        marcarVarios(posicoesLidasNoHistorico(capitulos, new Set(registros.map((r) => r.referencia))));
      })
      // Sem o histórico, o plano segue só com o que foi marcado nele.
      .catch(() => undefined);
    return () => {
      cancelado = true;
    };
  }, [pronto, status, idPlano, inicio, capitulos, marcarVarios]);

  // Ao ler o último capítulo, o plano vai para o histórico de planos concluídos (uma vez só).
  const concluido =
    !!estado && capitulos.length > 0 && [...lidosParaConjunto(estado.lidos)].filter((p) => p < capitulos.length).length >= capitulos.length;
  useEffect(() => {
    if (!concluido || !estado || !definicao || !pronto || !concluidosProntos) return;
    registrar({
      plano: estado.plano,
      nome: definicao.nome,
      inicio: estado.inicio,
      concluidoEm: hojeEmBrasilia(),
      capitulos: capitulos.length,
    });
  }, [concluido, estado, definicao, capitulos.length, pronto, concluidosProntos, registrar]);

  const iniciar = useCallback(
    (slug: string, dia: string) => {
      if (!planoPorSlug(slug)) return;
      const novo: EstadoPlano = { plano: slug, inicio: dia, lidos: "" };
      setEstado(novo);
      gravar(novo);
    },
    [gravar]
  );

  /** false se os dados não formam um plano válido (nome vazio, sem livros, prazo fora do limite). */
  const iniciarPersonalizado = useCallback(
    (dados: { nome: string; livros: string[]; dias: number }, dia: string) => {
      const novo = criarEstadoPersonalizado(dados, dia);
      if (!novo) return false;
      setEstado(novo);
      gravar(novo);
      return true;
    },
    [gravar]
  );

  const alternarLido = useCallback(
    (posicao: number) => {
      setEstado((atual) => {
        if (!atual) return atual;
        const novo = alternarLidoNoEstado(atual, posicao);
        gravar(novo);
        return novo;
      });
    },
    [gravar]
  );

  /**
   * Abandona o plano. O servidor só aceita estados válidos, então em vez de apagar gravamos um
   * estado "encerrado" (plano que não existe), que `normalizarEstado` trata como sem plano.
   */
  const abandonar = useCallback(
    (dia: string) => {
      setEstado(null);
      gravar({ plano: PLANO_ENCERRADO, inicio: dia, lidos: "" });
    },
    [gravar]
  );

  return { estado, definicao, capitulos, pronto, iniciar, iniciarPersonalizado, alternarLido, abandonar };
}

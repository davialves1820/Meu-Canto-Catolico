"use client";

import { useState, useMemo } from "react";
import { Heart } from "lucide-react";
import { SLUG_PARA_CAT, CONFIG_CAT, OracoesCategoriaPageProps } from "@/types/oracao";
import { useOracoes } from "@/lib/client/hooks/oracoes/useOracoes";
import { useFavoritos } from "@/lib/client/hooks/favoritos/useFavoritos";
import { obterPrimeiraLetra } from "@/lib/client/hooks/utils/primeiraLetra";
import OracoesSidebar from "./OracoesSidebar";
import HeroCategoria from "./HeroCategoria";
import FiltroLetra from "./FiltroLetra";
import GruposOracoes from "./GrupoOracoes";
import DetalheOracao from "./DetalheOracao";

function OracoesLoadingSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {/* Filtro de letras skeleton */}
      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-11 h-11 rounded-xl bg-surface-container-high" />
        ))}
      </div>
      {/* Cards skeleton */}
      <div className="space-y-12">
        {[1, 2].map((g) => (
          <div key={g}>
            <div className="flex items-center gap-6 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-surface-container-high" />
              <div className="h-px flex-1 bg-surface-container-high" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((c) => (
                <div key={c} className="flex items-center gap-6 p-6 border border-outline-variant/30 rounded-2xl bg-surface-container-lowest">
                  <div className="w-14 h-14 rounded-xl bg-surface-container-high" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-surface-container-high rounded" />
                    <div className="h-3 w-1/2 bg-surface-container-high rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OracoesCategoriaPage({ slug }: OracoesCategoriaPageProps) {
  const nomeCat = SLUG_PARA_CAT[slug];
  const config = nomeCat ? CONFIG_CAT[nomeCat] : null;

  const { oracoes, letras, loading } = useOracoes(nomeCat);

  const [letraAtiva, setLetraAtiva] = useState<string | null>(null);
  const [indiceSelecionado, setIndiceSelecionado] = useState<number | null>(null);
  const { favoritos, ehFavorito, alternar } = useFavoritos("oracoes");
  /**
   * Favoritas no momento em que o filtro foi ligado. Desfavoritar com o filtro ligado não
   * faz o cartão (ou a oração aberta) sumir na hora; some ao desligar e ligar de novo.
   */
  const [filtroFavoritas, setFiltroFavoritas] = useState<Set<string> | null>(null);

  const visiveis = useMemo(() => {
    return oracoes.filter(
      (o) =>
        (!letraAtiva || obterPrimeiraLetra(o.titulo) === letraAtiva) &&
        (!filtroFavoritas || filtroFavoritas.has(o.slug))
    );
  }, [oracoes, letraAtiva, filtroFavoritas]);

  const alternarFiltroFavoritas = () => {
    setIndiceSelecionado(null);
    setFiltroFavoritas((atual) => (atual ? null : new Set(favoritos)));
  };

  const oracaoSelecionada =
    indiceSelecionado !== null ? visiveis[indiceSelecionado] : null;

  const irProxima = () =>
    setIndiceSelecionado((i) => (i !== null && i < visiveis.length - 1 ? i + 1 : i));
  const irAnterior = () =>
    setIndiceSelecionado((i) => (i !== null && i > 0 ? i - 1 : i));

  if (!nomeCat || !config) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-16">
        <HeroCategoria nomeCat={nomeCat} config={config} quantidadeOracoes={oracoes.length} />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter items-start">
          <OracoesSidebar currentCat={nomeCat} />

          <div className="md:col-span-9 space-y-12">
            {loading ? (
              <OracoesLoadingSkeleton />
            ) : (
              <>
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={alternarFiltroFavoritas}
                    aria-pressed={filtroFavoritas !== null}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-label-md font-bold transition-all border ${
                      filtroFavoritas
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-secondary/40"
                    }`}
                  >
                    <Heart size={16} aria-hidden="true" fill={filtroFavoritas ? "currentColor" : "none"} />
                    Favoritas
                  </button>
                  {filtroFavoritas && visiveis.length === 0 && (
                    <p className="mt-4 font-body-md text-on-surface-variant">
                      Você ainda não favoritou nenhuma oração{letraAtiva ? " com esta inicial" : " desta categoria"}. Toque no
                      coração de uma oração para guardá-la aqui.
                    </p>
                  )}
                </div>
                <FiltroLetra
                  letras={letras}
                  letraAtiva={letraAtiva}
                  setLetraAtiva={setLetraAtiva}
                  config={config}
                  visiveis={visiveis}
                />
                <GruposOracoes
                  visiveis={visiveis}
                  setIndiceSelecionado={setIndiceSelecionado}
                  config={config}
                  ehFavorito={ehFavorito}
                  aoFavoritar={alternar}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {oracaoSelecionada && indiceSelecionado !== null && (
        <DetalheOracao
          oracao={oracaoSelecionada}
          config={config}
          aoFechar={() => setIndiceSelecionado(null)}
          aoAnterior={irAnterior}
          aoProximo={irProxima}
          temAnterior={indiceSelecionado > 0}
          temProximo={indiceSelecionado < visiveis.length - 1}
          favorito={ehFavorito(oracaoSelecionada.slug)}
          aoFavoritar={() => alternar(oracaoSelecionada.slug)}
        />
      )}
    </div>
  );
}

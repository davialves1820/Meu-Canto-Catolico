"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Book, BookMarked, type LucideIcon } from "lucide-react";
import HistoricoLista, { type ConfigHistorico } from "@/components/historico/HistoricoLista";
import {
  buscarPontosDeLeitura,
  excluirLeitura,
  listarLeituras,
  salvarAnotacaoLeitura,
  type PontoDeLeitura,
} from "@/lib/client/leituraApi";
import { ROTULO_LEITURA, TIPOS_LEITURA } from "@/lib/shared/leitura";

const CONFIG: ConfigHistorico = {
  tipos: TIPOS_LEITURA,
  rotuloTipo: (t) => ROTULO_LEITURA[t as keyof typeof ROTULO_LEITURA] ?? t,
  listar: listarLeituras,
  salvarAnotacao: salvarAnotacaoLeitura,
  excluir: excluirLeitura,
  vazio: {
    titulo: "Nenhuma leitura registrada",
    semFiltro:
      "Quando você marcar um capítulo da Bíblia, um capítulo do Catecismo, a liturgia do dia ou um santo como lidos, eles aparecem aqui.",
    link: { href: "/biblia", rotulo: "Começar pela Bíblia" },
  },
};

const ICONES: Record<PontoDeLeitura["tipo"], LucideIcon> = { biblia: Book, catecismo: BookMarked };

/** "Continuar lendo": o ponto seguinte à última leitura da Bíblia e do Catecismo. */
function ContinuarLendo() {
  const [pontos, setPontos] = useState<PontoDeLeitura[]>([]);

  useEffect(() => {
    let cancelado = false;
    buscarPontosDeLeitura()
      .then(({ pontos }) => !cancelado && setPontos(pontos))
      // Atalho opcional: sem ele a página continua útil.
      .catch(() => undefined);
    return () => {
      cancelado = true;
    };
  }, []);

  if (pontos.length === 0) return null;

  return (
    <section className="mb-10" aria-labelledby="continuar-lendo">
      <h2 id="continuar-lendo" className="mb-4 font-label-md text-secondary">
        Continuar lendo
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {pontos.map(({ tipo, href, titulo, detalhe }) => {
          const Icone = ICONES[tipo];
          return (
            <Link
              key={tipo}
              href={href}
              className="group flex items-center gap-4 rounded-2xl border border-primary/30 bg-card p-5 transition-colors hover:border-primary"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icone size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-xl text-foreground truncate">{titulo}</span>
                <span className="block truncate font-body-sm text-on-surface-variant">{detalhe}</span>
              </span>
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/** "Minhas leituras": o que foi marcado como lido, por data, e o atalho para continuar. */
export default function LeiturasView() {
  return (
    <div>
      <ContinuarLendo />
      <HistoricoLista config={CONFIG} />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { SecaoSequencia } from "@/lib/rosario/sequencia";

interface Props {
  secoes: SecaoSequencia[];
  passoIndex: number;
  concluidos: Set<number>;
  corDestaque: string;
  corTextoDestaque: string;
  onSelecionarPasso: (indice: number) => void;
}

/** "Orações Iniciais" -> "Início"; "3º Mistério — Nome" -> "3º"; "Orações Finais" -> "Final". */
function rotuloCurto(titulo: string) {
  if (titulo === "Orações Iniciais") return "Início";
  if (titulo === "Orações Finais") return "Final";
  return titulo.split(" ")[0];
}

/** Trilha horizontal com as etapas do terço (início, 5 mistérios, final) para pular entre elas. */
export function EtapasTerco({ secoes, passoIndex, concluidos, corDestaque, corTextoDestaque, onSelecionarPasso }: Props) {
  const ativoRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    ativoRef.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [passoIndex]);

  return (
    <nav aria-label="Etapas do terço">
      <ol className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {secoes.map((secao) => {
          const indices = secao.itens.map((i) => i.indice);
          const ativa = indices.includes(passoIndex);
          const feitos = indices.filter((i) => concluidos.has(i)).length;
          const completa = feitos === indices.length;
          return (
            <li key={secao.titulo} ref={ativa ? ativoRef : undefined} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelecionarPasso(indices[0])}
                aria-current={ativa ? "step" : undefined}
                aria-label={`${secao.titulo}${completa ? " — concluída" : ""}`}
                className={`inline-flex h-9 min-w-[3.25rem] items-center justify-center gap-1 rounded-full border px-3 font-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  ativa
                    ? "border-transparent"
                    : completa
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-card text-soft hover:bg-pearl"
                }`}
                style={ativa ? { backgroundColor: corDestaque, color: corTextoDestaque } : undefined}
              >
                {completa && !ativa && <Check size={12} strokeWidth={3} aria-hidden="true" />}
                {rotuloCurto(secao.titulo)}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

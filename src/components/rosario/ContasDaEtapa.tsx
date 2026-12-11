"use client";

import type { TipoConta } from "@/types/rosario";
import type { SecaoSequencia } from "@/lib/rosario/sequencia";

interface Props {
  secao: SecaoSequencia;
  passoIndex: number;
  concluidos: Set<number>;
  corDestaque: string;
  corTextoDestaque: string;
  onSelecionarPasso: (indice: number) => void;
}

const SIMBOLO: Record<TipoConta, string> = {
  cruz: "✝",
  creio: "C",
  "pai-nosso": "PN",
  "ave-maria": "",
  gloria: "G",
  "o-meu-jesus": "Ó",
  "salve-rainha": "SR",
};

/** As "contas" da etapa atual: Ave-Marias pequenas, demais orações maiores, como num terço de verdade. */
export function ContasDaEtapa({ secao, passoIndex, concluidos, corDestaque, corTextoDestaque, onSelecionarPasso }: Props) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Contas desta etapa">
      {secao.itens.map(({ passo, indice }) => {
        const ativa = indice === passoIndex;
        const feita = concluidos.has(indice);
        const pequena = passo.tipo === "ave-maria";
        return (
          <li key={passo.ordem}>
            <button
              type="button"
              onClick={() => onSelecionarPasso(indice)}
              aria-current={ativa ? "step" : undefined}
              aria-label={`${passo.rotulo}${feita ? " — concluída" : ""}`}
              title={passo.rotulo}
              className={`flex items-center justify-center rounded-full border font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:duration-200 ${
                pequena ? "h-8 w-8 text-[12px]" : "h-10 w-10 text-[12px]"
              } ${
                ativa
                  ? "border-transparent shadow-md motion-safe:scale-110"
                  : feita
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border bg-surface-container-low text-faint hover:border-primary/50"
              }`}
              style={
                ativa
                  ? { backgroundColor: corDestaque, color: corTextoDestaque, boxShadow: `0 0 0 4px ${corDestaque}33` }
                  : undefined
              }
            >
              {pequena ? passo.posicaoNaDezena : SIMBOLO[passo.tipo]}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

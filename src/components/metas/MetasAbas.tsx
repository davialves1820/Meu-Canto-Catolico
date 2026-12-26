"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import MetasView from "./MetasView";
import MetasLeituraView, { type LivroParaMeta } from "./MetasLeituraView";

const ABAS = [
  { id: "oracao", rotulo: "Oração" },
  { id: "leitura", rotulo: "Leitura" },
] as const;

/** Metas de oração e de leitura na mesma página, separadas por abas (setas trocam de aba). */
export default function MetasAbas({ livros }: { livros: LivroParaMeta[] }) {
  const [ativa, setAtiva] = useState<(typeof ABAS)[number]["id"]>("oracao");
  const botoes = useRef<Record<string, HTMLButtonElement | null>>({});

  function aoTeclar(e: KeyboardEvent, indice: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const novo = ABAS[(indice + (e.key === "ArrowRight" ? 1 : -1) + ABAS.length) % ABAS.length];
    setAtiva(novo.id);
    botoes.current[novo.id]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="Tipo de meta" className="mb-8 flex gap-2 border-b border-outline-variant/30">
        {ABAS.map((aba, i) => (
          <button
            key={aba.id}
            ref={(el) => {
              botoes.current[aba.id] = el;
            }}
            role="tab"
            id={`aba-${aba.id}`}
            aria-selected={ativa === aba.id}
            aria-controls={`painel-${aba.id}`}
            tabIndex={ativa === aba.id ? 0 : -1}
            onClick={() => setAtiva(aba.id)}
            onKeyDown={(e) => aoTeclar(e, i)}
            className={`-mb-px border-b-2 px-5 py-3 font-label-md transition-colors ${
              ativa === aba.id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
            }`}
          >
            {aba.rotulo}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`painel-${ativa}`} aria-labelledby={`aba-${ativa}`}>
        {ativa === "oracao" ? <MetasView /> : <MetasLeituraView livros={livros} />}
      </div>
    </div>
  );
}

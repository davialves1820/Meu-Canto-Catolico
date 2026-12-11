"use client";

import type { PropsMysterySelector } from "@/types/rosario";
import { corDoTextoSobre } from "@/lib/rosario/cores";

/** "Segunda-feira" -> "Seg". */
const abreviar = (dia: string) => dia.slice(0, 3);

export function MysterySelector({
  grupos,
  misterioSlug,
  slugRecomendadoHoje,
  onSelecionar,
}: PropsMysterySelector) {
  return (
    <div
      className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4"
      role="tablist"
      aria-label="Escolha dos mistérios do terço"
    >
      {grupos.map((grupo) => {
        const ativo = grupo.slug === misterioSlug;
        const recomendadoHoje = grupo.slug === slugRecomendadoHoje;
        return (
          <button
            key={grupo.slug}
            type="button"
            role="tab"
            aria-selected={ativo}
            onClick={() => onSelecionar(grupo.slug)}
            className={`relative flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              ativo
                ? "border-transparent shadow-md"
                : "border-border bg-card text-on-surface hover:border-primary/40 hover:shadow-sm"
            }`}
            style={ativo ? { backgroundColor: grupo.cor, color: corDoTextoSobre(grupo.cor) } : undefined}
          >
            {recomendadoHoje && (
              <span
                className="absolute -top-2 -right-2 rounded-full bg-primary px-2 py-0.5 font-label-sm text-[11px] text-primary-foreground shadow-sm"
                aria-label="Recomendado para hoje"
              >
                hoje
              </span>
            )}
            <span aria-hidden="true" className="text-lg leading-none">
              {grupo.emoji}
            </span>
            <span className="font-body-sm font-semibold leading-tight">{grupo.nome.replace("Mistérios ", "")}</span>
            <span className={`font-label-sm text-[11px] ${ativo ? "opacity-80" : "text-faint"}`}>
              {grupo.dias.map(abreviar).join(" · ")}
            </span>
          </button>
        );
      })}
    </div>
  );
}

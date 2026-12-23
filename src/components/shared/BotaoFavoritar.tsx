"use client";

import { Heart } from "lucide-react";

interface PropsBotaoFavoritar {
  favorito: boolean;
  aoAlternar: () => void;
  /** "rotulo" mostra o texto ao lado do ícone; "icone" só o coração. */
  variante?: "rotulo" | "icone";
  className?: string;
}

/** Botão de coração para favoritar; o estado é lido por leitores de tela via aria-pressed. */
export default function BotaoFavoritar({ favorito, aoAlternar, variante = "icone", className = "" }: PropsBotaoFavoritar) {
  const rotulo = favorito ? "Remover dos favoritos" : "Favoritar oração";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        aoAlternar();
      }}
      aria-pressed={favorito}
      aria-label={rotulo}
      title={rotulo}
      className={`inline-flex items-center gap-2 rounded-full transition-colors text-on-surface-variant hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 ${
        variante === "icone" ? "p-2" : "px-4 py-2 border border-outline-variant/40 font-label-sm"
      } ${favorito ? "text-primary" : ""} ${className}`}
    >
      <Heart
        size={variante === "icone" ? 20 : 16}
        aria-hidden="true"
        className="motion-safe:transition-transform motion-safe:active:scale-125"
        fill={favorito ? "currentColor" : "none"}
      />
      {variante === "rotulo" && <span>{favorito ? "Favorita" : "Favoritar"}</span>}
    </button>
  );
}

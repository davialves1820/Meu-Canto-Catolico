"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import type { PropsControls } from "@/types/rosario";

/**
 * Barra de navegação entre as orações. No celular fica fixa no rodapé da tela, ao alcance
 * do polegar, para quem reza sem precisar rolar a página até o botão.
 */
export function Controls({ temAnterior, ultimo, iniciado, onProxima, onAnterior, onConcluir }: PropsControls) {
  return (
    <div
      className="fixed inset-x-0 bottom-[var(--barra-inferior)] z-40 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:static md:z-auto md:border-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none"
      role="group"
      aria-label="Navegação entre orações"
    >
      <div className="mx-auto flex max-w-container-max items-center gap-3">
        <button
          type="button"
          onClick={onAnterior}
          disabled={!temAnterior}
          aria-label="Oração anterior"
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-on-surface transition-colors hover:bg-pearl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={ultimo ? onConcluir : onProxima}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-body-md font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {ultimo ? (
            <>
              Concluir terço <Check size={18} aria-hidden="true" />
            </>
          ) : (
            <>
              {iniciado ? "Próxima oração" : "Começar"} <ChevronRight size={18} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

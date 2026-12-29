"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  assinarToasts,
  dispensar,
  lerToasts,
  lerToastsNoServidor,
  mostrarToastPendente,
  pausar,
  retomar,
  type TipoToast,
} from "@/lib/client/toast";

const ESTILO: Record<TipoToast, { icone: typeof Info; classes: string }> = {
  sucesso: { icone: CheckCircle2, classes: "text-primary" },
  info: { icone: Info, classes: "text-primary" },
  erro: { icone: AlertCircle, classes: "text-destructive" },
};

/**
 * Mostra os toasts de `lib/client/toast`. Fica no topo da tela, centralizado: embaixo ele
 * brigaria com a barra de navegação mobile, os controles do Rosário e o aviso de instalação.
 */
export function ToastHost() {
  const toasts = useSyncExternalStore(assinarToasts, lerToasts, lerToastsNoServidor);

  useEffect(() => {
    mostrarToastPendente();
  }, []);

  // Esc fecha o mais recente, sem roubar o foco de ninguém.
  useEffect(() => {
    if (toasts.length === 0) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispensar(toasts[toasts.length - 1].id);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [toasts]);

  return (
    <div
      aria-label="Notificações"
      role="region"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex flex-col items-center gap-2 px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)]"
    >
      {toasts.map((t) => {
        const { icone: Icone, classes } = ESTILO[t.tipo];
        return (
          <div
            key={t.id}
            role={t.tipo === "erro" ? "alert" : "status"}
            onMouseEnter={() => pausar(t.id)}
            onMouseLeave={() => retomar(t.id)}
            onFocus={() => pausar(t.id)}
            onBlur={() => retomar(t.id)}
            className="toast-entrada pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm text-on-surface shadow-lg"
          >
            <Icone className={`mt-0.5 h-4 w-4 shrink-0 ${classes}`} aria-hidden="true" />
            <p className="flex-1 leading-snug">{t.mensagem}</p>
            <button
              type="button"
              onClick={() => dispensar(t.id)}
              aria-label="Fechar notificação"
              className="-m-1 rounded p-1 text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

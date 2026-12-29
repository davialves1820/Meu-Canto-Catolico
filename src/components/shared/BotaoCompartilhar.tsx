"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "@/lib/client/toast";
import { urlParaCompartilhar } from "@/lib/shared/compartilhar";

interface Props {
  /** Título da mensagem, ex.: "Evangelho Lc 1,26-38". */
  titulo: string;
  /** Trecho que acompanha o link (já resumido). */
  texto?: string;
  /** Caminho a compartilhar (ex.: "/liturgia"); sem ele, vale a página atual. */
  caminho?: string;
  /** "botao" (ícone + texto) ou "icone" (só o ícone, para barras compactas). */
  variante?: "botao" | "icone";
  className?: string;
}

type Estado = "parado" | "copiado" | "erro";

const RESTAURAR_EM_MS = 2500;

/**
 * Compartilha com a Web Share API (abre o WhatsApp e afins no celular). Onde ela não existe,
 * copia o link e avisa no próprio botão. Cancelar o compartilhamento não é tratado como erro.
 */
export default function BotaoCompartilhar({ titulo, texto, caminho, variante = "botao", className = "" }: Props) {
  const [estado, setEstado] = useState<Estado>("parado");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  const avisar = (novo: Estado) => {
    setEstado(novo);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setEstado("parado"), RESTAURAR_EM_MS);
  };

  const compartilhar = async () => {
    const url = urlParaCompartilhar(window.location.origin, window.location.href, caminho);

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: titulo, text: texto, url });
        return;
      } catch (erro) {
        // Fechar a janela de compartilhamento não é falha; qualquer outro erro cai no "copiar link".
        if (erro instanceof DOMException && erro.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      avisar("copiado");
      toast("Link copiado");
    } catch {
      avisar("erro");
      toast.erro("Não foi possível copiar o link");
    }
  };

  const rotulo =
    estado === "copiado" ? "Link copiado!" : estado === "erro" ? "Não foi possível copiar" : "Compartilhar";
  const Icone = estado === "copiado" ? Check : Share2;

  const base =
    "inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  const estilo =
    variante === "icone"
      ? "p-2 rounded-full text-on-surface-variant hover:bg-black/5"
      : "rounded-xl border border-primary/40 px-6 py-3 text-[12px] font-bold uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground";

  return (
    <>
      <button
        type="button"
        onClick={compartilhar}
        title="Compartilhar"
        aria-label={variante === "icone" ? "Compartilhar" : undefined}
        className={`${base} ${estilo} ${className}`}
      >
        <Icone size={variante === "icone" ? 20 : 16} aria-hidden="true" />
        {variante === "botao" && <span>{rotulo}</span>}
      </button>
      {/* Avisa leitores de tela do resultado, inclusive na variante só com ícone. */}
      <span role="status" aria-live="polite" className="sr-only">
        {estado === "parado" ? "" : rotulo}
      </span>
    </>
  );
}

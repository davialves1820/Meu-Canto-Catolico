"use client";

import { useState } from "react";
import { Download, Share } from "lucide-react";
import { useInstalarApp } from "@/lib/client/hooks/pwa/useInstalarApp";

const ESTILO =
  "inline-flex items-center gap-2 font-body-sm text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded";

/**
 * Link do rodapé para instalar o aplicativo: abre o aviso nativo onde ele existe (Chrome/Android)
 * e mostra o passo a passo no iPhone. Some se o app já está instalado ou o navegador não oferece instalação.
 */
export default function BotaoInstalarApp() {
  const { instalado, ios, podeInstalar, instalar } = useInstalarApp();
  const [mostrarIOS, setMostrarIOS] = useState(false);

  if (instalado) return null;

  if (podeInstalar) {
    return (
      <button type="button" onClick={instalar} className={ESTILO}>
        <Download size={16} aria-hidden="true" />
        Instalar o aplicativo
      </button>
    );
  }

  if (ios) {
    return (
      <div>
        <button type="button" onClick={() => setMostrarIOS((v) => !v)} aria-expanded={mostrarIOS} className={ESTILO}>
          <Download size={16} aria-hidden="true" />
          Instalar no iPhone
        </button>
        {mostrarIOS && (
          <p className="mt-2 max-w-xs font-body-sm leading-snug text-on-surface-variant">
            Toque em <Share size={12} className="inline -mt-0.5" aria-hidden="true" /> Compartilhar e depois em
            &ldquo;Adicionar à Tela de Início&rdquo;.
          </p>
        )}
      </div>
    );
  }

  return null;
}

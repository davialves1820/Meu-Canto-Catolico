"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

// A fonte da verdade é a classe `dark` em <html>, definida antes da pintura por um script
// no layout. Observar a classe mantém o botão em sincronia sem estado duplicado.
function assinar(aoMudar: () => void) {
  const observador = new MutationObserver(aoMudar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observador.disconnect();
}

const estaEscuro = () => document.documentElement.classList.contains("dark");

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const escuro = useSyncExternalStore(assinar, estaEscuro, () => false);

  const alternar = () => {
    const proximo = !escuro;
    document.documentElement.classList.toggle("dark", proximo);
    try {
      localStorage.setItem("tema", proximo ? "escuro" : "claro");
    } catch {
      // armazenamento indisponível: a troca vale só nesta visita
    }
  };

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? "Ativar tema claro" : "Ativar tema escuro"}
      title={escuro ? "Tema claro" : "Tema escuro"}
      className={`p-2 rounded-lg text-foreground hover:bg-pearl transition-colors ${className}`}
    >
      {escuro ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  );
}

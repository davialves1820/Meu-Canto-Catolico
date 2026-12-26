"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, Loader2, type LucideIcon } from "lucide-react";

export interface PropsBotaoRegistrar {
  /** Grava no servidor; deve falhar com um Error de mensagem amigável. */
  registrar: () => Promise<unknown>;
  /** Ex.: "Marcar como rezado". */
  rotulo: string;
  /** Ex.: "Registrado no histórico". */
  rotuloFeito: string;
  icone: LucideIcon;
  /** Convite para quem não está logado, ex.: "Para guardar o seu histórico,". */
  conviteLogin: string;
  linkVer: { href: string; rotulo: string };
  className?: string;
}

type Estado = "parado" | "enviando" | "registrado" | "erro" | "login";

/**
 * Botão de registrar no histórico ("Marcar como rezado" / "Marcar como lido"). Quem não está
 * logado é convidado a entrar; cliques repetidos ficam bloqueados durante o envio e o servidor
 * também ignora duplicados. Troque o `key` ao mudar o item, para o botão recomeçar.
 */
export default function BotaoRegistrarHistorico({
  registrar,
  rotulo,
  rotuloFeito,
  icone: Icone,
  conviteLogin,
  linkVer,
  className = "",
}: PropsBotaoRegistrar) {
  const { status } = useSession();
  const caminho = usePathname();
  const [estado, setEstado] = useState<Estado>("parado");
  const [mensagem, setMensagem] = useState("");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (temporizador.current && clearTimeout(temporizador.current)), []);

  const voltarDepois = (ms: number) => {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setEstado("parado"), ms);
  };

  async function marcar() {
    if (estado === "enviando") return;
    if (status !== "authenticated") {
      setEstado("login");
      return;
    }
    setEstado("enviando");
    try {
      await registrar();
      setEstado("registrado");
      voltarDepois(4000);
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível registrar.");
      setEstado("erro");
      voltarDepois(5000);
    }
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={marcar}
        disabled={estado === "enviando" || status === "loading"}
        className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-label-md transition-all disabled:opacity-60 ${
          estado === "registrado"
            ? "border border-primary text-primary"
            : "bg-primary text-on-primary hover:bg-primary/90"
        }`}
      >
        {estado === "enviando" ? (
          <Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" />
        ) : estado === "registrado" ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Icone size={16} aria-hidden="true" />
        )}
        {estado === "registrado" ? rotuloFeito : rotulo}
      </button>

      <p role="status" aria-live="polite" className="min-h-5 text-center text-sm text-on-surface-variant">
        {estado === "login" && (
          <>
            {conviteLogin}{" "}
            <Link
              href={`/entrar?callbackUrl=${encodeURIComponent(caminho)}`}
              className="text-primary underline hover:no-underline"
            >
              entre na sua conta
            </Link>
            .
          </>
        )}
        {estado === "registrado" && (
          <Link href={linkVer.href} className="text-primary underline hover:no-underline">
            {linkVer.rotulo}
          </Link>
        )}
        {estado === "erro" && mensagem}
      </p>
    </div>
  );
}

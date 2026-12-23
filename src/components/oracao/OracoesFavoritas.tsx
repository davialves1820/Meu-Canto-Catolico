"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useFavoritos } from "@/lib/client/hooks/favoritos/useFavoritos";
import type { TituloOracao } from "@/lib/shared/titulosOracoes";

interface PropsOracoesFavoritas {
  oracoes: TituloOracao[];
  /** Na home a seção some quando não há favoritas; na conta mostra como começar. */
  ocultarSeVazio?: boolean;
  /** Quantas mostrar; as mais recentes primeiro. */
  limite?: number;
  className?: string;
}

/** "Minhas orações": links para as orações favoritadas por quem está usando o site. */
export default function OracoesFavoritas({ oracoes, ocultarSeVazio = false, limite, className = "" }: PropsOracoesFavoritas) {
  const { favoritos, pronto } = useFavoritos("oracoes");

  const porSlug = new Map(oracoes.map((o) => [o.slug, o]));
  const lista = favoritos
    .map((slug) => porSlug.get(slug))
    .filter((o): o is TituloOracao => !!o)
    .reverse();
  const visiveis = limite ? lista.slice(0, limite) : lista;

  if (ocultarSeVazio && lista.length === 0) return null;

  return (
    <section className={className} aria-labelledby="minhas-oracoes">
      <h2 id="minhas-oracoes" className="text-[12px] font-semibold text-primary uppercase tracking-[0.3em] mb-4">
        Minhas orações
      </h2>
      {lista.length === 0 ? (
        <p className="font-body-md text-on-surface-variant">
          {pronto ? "Você ainda não favoritou nenhuma oração. " : "Carregando… "}
          <Link href="/oracoes" className="text-primary underline hover:no-underline">
            Explorar orações
          </Link>
        </p>
      ) : (
        <>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visiveis.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/oracoes/${o.slug}`}
                  className="group flex items-center gap-3 rounded-xl border border-outline-variant/40 bg-card px-5 py-4 hover:border-primary transition-colors"
                >
                  <Heart size={16} aria-hidden="true" fill="currentColor" className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 truncate font-body-md text-on-surface group-hover:text-primary transition-colors">
                    {o.titulo}
                  </span>
                  <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-on-surface-variant group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
          {limite && lista.length > limite && (
            <p className="mt-3 text-sm text-on-surface-variant">
              +{lista.length - limite} na sua <Link href="/conta" className="text-primary underline hover:no-underline">conta</Link>
            </p>
          )}
        </>
      )}
    </section>
  );
}

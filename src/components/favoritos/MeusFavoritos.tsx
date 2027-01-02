"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Heart } from "lucide-react";
import BotaoFavoritar from "@/components/shared/BotaoFavoritar";
import { useFavoritos } from "@/lib/client/hooks/favoritos/useFavoritos";
import { avisosDeFavoritos } from "@/lib/client/favoritos";

interface Item {
  slug: string;
  nome: string;
}

interface PropsMeusFavoritos {
  /** Slug e título de todas as orações e novenas: o nome de cada favorito sai daqui. */
  oracoes: { slug: string; titulo: string }[];
  novenas: { slug: string; titulo: string }[];
  /** Só na home: o que acontece hoje (festa de santo, novena em andamento ou prestes a começar). */
  hoje?: {
    santosDeHoje: Item[];
    novenasDoMomento: { slug: string; titulo: string; detalhe: string }[];
  };
  /** Na home a seção some quando não há favoritos; na conta mostra como começar. */
  ocultarSeVazio?: boolean;
  /** Quantos mostrar por tipo (os mais recentes primeiro); sem limite, mostra todos. */
  limite?: number;
  className?: string;
}

/** Os nomes dos santos favoritos vêm do servidor (a lista inteira de 700+ santos não vai ao navegador). */
function useNomesDeSantos(slugs: string[], ativo: boolean): Map<string, string> {
  const [nomes, setNomes] = useState<Map<string, string>>(new Map());
  const chave = slugs.join(",");

  useEffect(() => {
    if (!ativo || chave === "") return;
    let cancelado = false;
    fetch("/api/santos/favoritos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slugs: chave.split(","), compacto: true }),
      signal: AbortSignal.timeout(10_000),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d: { santos: Item[] }) => !cancelado && setNomes(new Map(d.santos.map((s) => [s.slug, s.nome]))))
      // Sem os nomes, os santos simplesmente não aparecem na lista; o resto continua funcionando.
      .catch(() => undefined);
    return () => {
      cancelado = true;
    };
  }, [chave, ativo]);

  return nomes;
}

function Grupo({
  titulo,
  itens,
  hrefDe,
  item,
  aoRemover,
  limite,
  hrefTodos,
}: {
  titulo: string;
  itens: Item[];
  hrefDe: (slug: string) => string;
  item: string;
  aoRemover: (slug: string) => void;
  limite?: number;
  hrefTodos?: string;
}) {
  if (itens.length === 0) return null;
  const visiveis = limite ? itens.slice(0, limite) : itens;

  return (
    <div>
      <h3 className="mb-3 font-label-md text-secondary">{titulo}</h3>
      <ul className="grid grid-cols-1 gap-3">
        {visiveis.map((i) => (
          <li
            key={i.slug}
            className="group flex items-center rounded-xl border border-outline-variant/40 bg-card transition-colors hover:border-primary"
          >
            <Link href={hrefDe(i.slug)} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-5 pr-2">
              <span className="min-w-0 flex-1 truncate font-body-md text-on-surface group-hover:text-primary">{i.nome}</span>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-on-surface-variant group-hover:text-primary" />
            </Link>
            <BotaoFavoritar favorito item={item} nome={i.nome} aoAlternar={() => aoRemover(i.slug)} className="mr-1 shrink-0" />
          </li>
        ))}
      </ul>
      {limite && itens.length > limite && (
        <p className="mt-3 text-sm text-on-surface-variant">
          +{itens.length - limite}{" "}
          {hrefTodos && (
            <Link href={hrefTodos} className="text-primary underline hover:no-underline">
              ver todos
            </Link>
          )}
        </p>
      )}
    </div>
  );
}

/**
 * "Meus favoritos": orações, santos e novenas favoritados, agrupados por tipo, com remoção direta.
 * Tudo vem do navegador (e da conta, com login); nada aqui é cacheado no servidor.
 */
export default function MeusFavoritos({ oracoes, novenas, hoje, ocultarSeVazio = false, limite, className = "" }: PropsMeusFavoritos) {
  const { status } = useSession();
  const fOracoes = useFavoritos("oracoes");
  const fSantos = useFavoritos("santos");
  const fNovenas = useFavoritos("novenas");
  const pronto = fOracoes.pronto && fSantos.pronto && fNovenas.pronto;

  const nomesSantos = useNomesDeSantos(fSantos.favoritos, fSantos.pronto);

  // Mais recentes primeiro; o que não existe mais no catálogo (ou ainda não carregou o nome) fica de fora.
  const listas = useMemo(() => {
    const resolver = (slugs: string[], nomes: Map<string, string>): Item[] =>
      [...slugs].reverse().flatMap((slug) => (nomes.has(slug) ? [{ slug, nome: nomes.get(slug)! }] : []));
    return {
      oracoes: resolver(fOracoes.favoritos, new Map(oracoes.map((o) => [o.slug, o.titulo]))),
      santos: resolver(fSantos.favoritos, nomesSantos),
      novenas: resolver(fNovenas.favoritos, new Map(novenas.map((n) => [n.slug, n.titulo]))),
    };
  }, [fOracoes.favoritos, fSantos.favoritos, fNovenas.favoritos, oracoes, novenas, nomesSantos]);

  const total = listas.oracoes.length + listas.santos.length + listas.novenas.length;
  // Sem login, a conta não tem o que mostrar: o "ver todos" só vale para quem entrou.
  const hrefTodos = status === "authenticated" ? "/conta" : undefined;
  const semFavoritos = fOracoes.favoritos.length + fSantos.favoritos.length + fNovenas.favoritos.length === 0;
  const avisos = hoje ? avisosDeFavoritos(hoje, fSantos.ehFavorito, fNovenas.ehFavorito) : [];

  // Na home, nada de piscar uma seção vazia enquanto os favoritos carregam.
  if (ocultarSeVazio && (!pronto || semFavoritos)) return null;

  return (
    <section className={className} aria-labelledby="meus-favoritos">
      <h2 id="meus-favoritos" className="text-[12px] font-semibold text-primary uppercase tracking-[0.3em] mb-4">
        Meus favoritos
      </h2>

      {avisos.length > 0 && (
        <ul role="status" className="mb-6 space-y-2 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          {avisos.map((a) => (
            <li key={`${a.tipo}:${a.slug}`} className="flex items-center gap-2">
              <Heart size={14} aria-hidden="true" fill="currentColor" className="shrink-0 text-primary" />
              <Link href={a.href} className="font-body-md text-on-surface hover:text-primary">
                {a.texto}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {total === 0 ? (
        <div className="font-body-md text-on-surface-variant">
          <p className="mb-3">
            {!pronto || !semFavoritos ? "Carregando…" : "Você ainda não tem favoritos."} Toque no coração <Heart size={14} className="inline -mt-0.5" aria-hidden="true" /> em
            uma oração, um santo ou uma novena para guardá-lo aqui.
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-2">
            {[
              { href: "/oracoes", rotulo: "Orações" },
              { href: "/santos", rotulo: "Santos" },
              { href: "/novenas", rotulo: "Novenas" },
            ].map(({ href, rotulo }) => (
              <Link key={href} href={href} className="text-primary underline hover:no-underline">
                {rotulo}
              </Link>
            ))}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] items-start gap-x-6 gap-y-8">
          <Grupo
            titulo="Orações"
            itens={listas.oracoes}
            hrefDe={(s) => `/oracoes/${s}`}
            item="oração"
            aoRemover={fOracoes.alternar}
            limite={limite}
            hrefTodos={hrefTodos}
          />
          <Grupo
            titulo="Santos"
            itens={listas.santos}
            hrefDe={(s) => `/santos/${s}`}
            item="santo"
            aoRemover={fSantos.alternar}
            limite={limite}
            hrefTodos={hrefTodos}
          />
          <Grupo
            titulo="Novenas"
            itens={listas.novenas}
            hrefDe={(s) => `/novenas/${s}`}
            item="novena"
            aoRemover={fNovenas.alternar}
            limite={limite}
            hrefTodos={hrefTodos}
          />
        </div>
      )}
    </section>
  );
}

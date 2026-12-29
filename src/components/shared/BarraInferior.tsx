"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { BookOpen, Cross, HandHeart, LayoutGrid, Newspaper, Info, UserRound, Sun, X, type LucideIcon } from "lucide-react";
import { RECURSOS } from "@/config/recursos";
import { useFocusTrap } from "@/lib/client/hooks/utils/useFocusTrap";

interface Atalho {
  href: string;
  titulo: string;
  icone: LucideIcon;
}

/** As seções mais usadas no dia a dia ficam a um toque; o resto vai para "Mais". */
const PRINCIPAIS: Atalho[] = [
  { href: "/liturgia", titulo: "Liturgia", icone: Sun },
  { href: "/biblia", titulo: "Bíblia", icone: BookOpen },
  { href: "/oracoes", titulo: "Orações", icone: HandHeart },
  { href: "/rosario", titulo: "Rosário", icone: Cross },
];

const hrefsPrincipais = new Set(PRINCIPAIS.map((a) => a.href));

const OUTRAS: Atalho[] = [
  ...RECURSOS.filter((r) => !hrefsPrincipais.has(r.href)).map((r) => ({ href: r.href, titulo: r.titulo, icone: r.icone })),
  { href: "/noticias", titulo: "Notícias", icone: Newspaper },
  { href: "/sobre", titulo: "Sobre", icone: Info },
];

function ativo(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Navegação fixa no rodapé do celular (some a partir de `md`, onde o Header já mostra tudo).
 * A altura dela vive em `--barra-inferior` (globals.css), que o resto da página usa para
 * não ficar escondido atrás dela.
 */
export function BarraInferior() {
  const pathname = usePathname();
  const { status } = useSession();
  const [aberto, setAberto] = useState(false);
  const [rotaAberta, setRotaAberta] = useState(pathname);
  const painelRef = useFocusTrap<HTMLDivElement>(aberto);

  // Navegar fecha o painel (ajuste de estado durante a renderização, sem efeito).
  if (rotaAberta !== pathname) {
    setRotaAberta(pathname);
    if (aberto) setAberto(false);
  }

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const logado = status === "authenticated";
  const conta: Atalho = logado
    ? { href: "/conta", titulo: "Minha conta", icone: UserRound }
    : { href: "/entrar", titulo: "Entrar", icone: UserRound };
  const maisAtivo = OUTRAS.some((a) => ativo(pathname, a.href));

  const classeItem = (selecionado: boolean) =>
    `flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
      selecionado ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
    }`;

  return (
    <>
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[var(--barra-inferior)] items-stretch border-t border-outline-variant bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        {PRINCIPAIS.map(({ href, titulo, icone: Icone }) => {
          const selecionado = ativo(pathname, href);
          return (
            <Link key={href} href={href} aria-current={selecionado ? "page" : undefined} className={classeItem(selecionado)}>
              <Icone className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{titulo}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-haspopup="dialog"
          className={classeItem(maisAtivo || aberto)}
        >
          <LayoutGrid className="h-5 w-5" aria-hidden="true" />
          <span>Mais</span>
        </button>
      </nav>

      {aberto && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Fechar menu"
            onClick={() => setAberto(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div
            ref={painelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mais seções"
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-outline-variant bg-surface-container-lowest p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-on-surface">Mais seções</h2>
              <button
                type="button"
                onClick={() => setAberto(false)}
                aria-label="Fechar"
                className="rounded-full p-2 text-on-surface-variant hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="grid grid-cols-3 gap-2">
              {[...OUTRAS, conta].map(({ href, titulo, icone: Icone }) => {
                const selecionado = ativo(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={selecionado ? "page" : undefined}
                      className={`flex h-full flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                        selecionado
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-outline-variant text-on-surface hover:bg-black/5"
                      }`}
                    >
                      <Icone className="h-5 w-5" aria-hidden="true" />
                      {titulo}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}

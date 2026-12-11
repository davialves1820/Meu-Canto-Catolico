"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Book, BookMarked } from "lucide-react";
import { CHAVE_PROGRESSO_CATECISMO } from "@/lib/client/hooks/catecismo/useProgressoCatecismo";

const CHAVE_BIBLIA = "progresso-biblia";

interface Atalho {
  href: string;
  rotulo: string;
  titulo: string;
  dataHora: number;
  Icone: typeof Book;
}

// O snapshot é uma string (estável entre leituras iguais); o parse fica no useMemo.
function assinar(aoMudar: () => void) {
  window.addEventListener("storage", aoMudar);
  return () => window.removeEventListener("storage", aoMudar);
}

function lerBruto() {
  try {
    return `${localStorage.getItem(CHAVE_BIBLIA) ?? ""}\u0000${localStorage.getItem(CHAVE_PROGRESSO_CATECISMO) ?? ""}`;
  } catch {
    return "";
  }
}

function interpretar(bruto: string): Atalho[] {
  const [biblia, catecismo] = bruto.split("\u0000");
  const atalhos: Atalho[] = [];

  try {
    const b = biblia ? JSON.parse(biblia) : null;
    if (b && typeof b.nomeLivro === "string" && Number.isInteger(b.capitulo)) {
      atalhos.push({
        href: `/biblia/${encodeURIComponent(b.nomeLivro)}/${b.capitulo}`,
        rotulo: "Bíblia",
        titulo: `${b.nomeLivro} ${b.capitulo}`,
        dataHora: Number(b.dataHora) || 0,
        Icone: Book,
      });
    }
  } catch {
    // dado corrompido: ignora
  }

  try {
    const c = catecismo ? JSON.parse(catecismo) : null;
    if (c && typeof c.slug === "string" && typeof c.titulo === "string") {
      atalhos.push({
        href: `/catecismo/${encodeURIComponent(c.slug)}`,
        rotulo: "Catecismo",
        titulo: c.titulo,
        dataHora: Number(c.dataHora) || 0,
        Icone: BookMarked,
      });
    }
  } catch {
    // dado corrompido: ignora
  }

  return atalhos.sort((a, b) => b.dataHora - a.dataHora);
}

/** Atalhos para retomar a última leitura da Bíblia e do Catecismo; some se não houver nenhuma. */
export default function ContinuarLeitura() {
  const bruto = useSyncExternalStore(assinar, lerBruto, () => "");
  const atalhos = useMemo(() => interpretar(bruto), [bruto]);

  if (atalhos.length === 0) return null;

  return (
    <section className="px-5 md:px-16 pt-4 pb-2" aria-labelledby="continuar-leitura">
      <h2 id="continuar-leitura" className="text-[12px] font-semibold text-primary uppercase tracking-[0.3em] mb-4">
        Continuar leitura
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {atalhos.map(({ href, rotulo, titulo, Icone }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-4 p-5 bg-card border border-primary/30 hover:border-primary transition-colors"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icone size={20} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-faint">{rotulo}</span>
              <span className="block truncate font-heading text-xl text-foreground">{titulo}</span>
            </span>
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

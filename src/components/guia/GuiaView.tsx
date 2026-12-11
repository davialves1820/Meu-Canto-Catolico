"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { ARTIGOS_GUIA, CATEGORIAS_GUIA, TEMAS_GUIA } from "@/config/guia";
import { buscarArtigosGuia } from "@/lib/shared/guia";

export default function GuiaView() {
  const [busca, setBusca] = useState("");
  const [tema, setTema] = useState<string | null>(null);

  const encontrados = useMemo(() => buscarArtigosGuia(ARTIGOS_GUIA, busca, tema), [busca, tema]);
  const buscando = busca.trim() !== "";

  return (
    <div className="space-y-16">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Ex.: documentos para casamento, padrinho, hospital..."
            aria-label="Buscar no guia"
            className="w-full rounded-full border border-outline-variant bg-card py-3.5 pl-12 pr-12 font-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary transition-colors"
          />
          {buscando && (
            <button
              type="button"
              onClick={() => setBusca("")}
              aria-label="Limpar busca"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="py-2 overflow-x-auto" role="group" aria-label="Filtrar por tema">
          <div className="flex items-center gap-1 min-w-max mx-auto w-fit">
            <button
              type="button"
              onClick={() => setTema(null)}
              aria-pressed={!tema}
              className={`h-8 px-4 text-[10px] font-bold uppercase tracking-widest transition-all ${
                !tema ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-primary"
              }`}
            >
              Todos
            </button>
            <div className="mx-2 h-4 w-px bg-outline-variant/30" aria-hidden="true" />
            {TEMAS_GUIA.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTema(tema === t ? null : t)}
                aria-pressed={tema === t}
                className={`h-8 px-2.5 text-[10px] font-bold uppercase tracking-widest transition-all ${
                  tema === t ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {encontrados.length === 0 ? (
        <p className="text-center font-body-md text-on-surface-variant" role="status">
          Nenhum artigo encontrado. Tente outra palavra ou escolha &quot;Todos&quot;.
        </p>
      ) : (
        CATEGORIAS_GUIA.map((categoria) => {
          const artigos = encontrados.filter((a) => a.categoria === categoria.id);
          if (artigos.length === 0) return null;
          return (
            <section key={categoria.id} aria-labelledby={`categoria-${categoria.id}`}>
              <div className="mb-8">
                <span className="font-label-sm text-secondary mb-2 block">{categoria.descricao}</span>
                <h2 id={`categoria-${categoria.id}`} className="font-headline-lg text-3xl md:text-4xl text-primary">
                  {categoria.titulo}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {artigos.map((artigo) => (
                  <Link
                    key={artigo.slug}
                    href={`/guia/${artigo.slug}`}
                    className="group flex flex-col gap-3 rounded-2xl border border-primary/30 bg-card p-6 transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-md"
                  >
                    <span className="font-label-sm text-[10px] uppercase tracking-widest text-secondary">{artigo.tema}</span>
                    <h3 className="font-heading text-xl font-semibold text-primary">{artigo.titulo}</h3>
                    <p className="font-body-sm leading-relaxed text-on-surface-variant flex-1">{artigo.resumo}</p>
                    <span className="inline-flex items-center gap-1.5 font-label-sm text-secondary">
                      Ler o guia
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

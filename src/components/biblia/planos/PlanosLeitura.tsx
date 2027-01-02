"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { BookOpen, Check } from "lucide-react";
import { usePlanoLeitura } from "@/lib/client/hooks/biblia/usePlanoLeitura";
import { registrarLeitura } from "@/lib/client/leituraApi";
import { toast } from "@/lib/client/toast";
import { hojeEmBrasilia } from "@/lib/shared/novenas";
import {
  PLANOS,
  capitulosDoPlano,
  planoPorSlug,
  resumirPlano,
  type ItemDoDia,
  type LivroDoPlano,
} from "@/lib/shared/planoLeitura";

const rotuloItem = (i: ItemDoDia) => `${i.nome} ${i.capitulo}`;

function LinhaCapitulo({ item, aoAlternar }: { item: ItemDoDia; aoAlternar: (i: ItemDoDia) => void }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3">
      <button
        type="button"
        onClick={() => aoAlternar(item)}
        aria-pressed={item.lido}
        aria-label={item.lido ? `Desmarcar ${rotuloItem(item)}` : `Marcar ${rotuloItem(item)} como lido`}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
          item.lido ? "border-primary bg-primary text-on-primary" : "border-outline text-transparent hover:border-primary"
        }`}
      >
        <Check className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className={`flex-1 ${item.lido ? "text-on-surface-variant line-through" : "text-on-surface"}`}>
        {rotuloItem(item)}
      </span>
      <Link
        href={`/biblia/${encodeURIComponent(item.nome)}/${item.capitulo}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <BookOpen className="h-4 w-4" aria-hidden="true" /> Ler
      </Link>
    </li>
  );
}

export default function PlanosLeitura({ livros }: { livros: LivroDoPlano[] }) {
  const { status } = useSession();
  const { estado, pronto, iniciar, alternarLido, abandonar } = usePlanoLeitura();
  const hoje = hojeEmBrasilia();

  const plano = estado ? planoPorSlug(estado.plano) : null;
  const capitulos = useMemo(() => (plano ? capitulosDoPlano(plano, livros) : []), [plano, livros]);
  const resumo = estado && plano ? resumirPlano(plano, capitulos, estado, hoje) : null;

  const alternar = (item: ItemDoDia) => {
    alternarLido(item.posicao);
    if (!item.lido) {
      toast(`${rotuloItem(item)} marcado como lido`);
      // Quem tem conta também ganha o registro no histórico de leituras (melhor esforço).
      if (status === "authenticated") {
        void registrarLeitura({ tipo: "biblia", referencia: item.referencia }).catch(() => {});
      }
    }
  };

  if (!pronto) return <p className="text-on-surface-variant">Carregando…</p>;

  if (!estado || !plano || !resumo) {
    return (
      <ul className="grid gap-4">
        {PLANOS.map((p) => (
          <li key={p.slug} className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
            <h2 className="mb-1 font-headline-md text-primary">{p.nome}</h2>
            <p className="mb-4 text-sm text-on-surface-variant">{p.descricao}</p>
            <button
              type="button"
              onClick={() => {
                iniciar(p.slug, hoje);
                toast(`Plano iniciado: ${p.nome}`);
              }}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90"
            >
              Começar hoje
            </button>
          </li>
        ))}
      </ul>
    );
  }

  const percentual = Math.round((resumo.lidos / Math.max(resumo.total, 1)) * 100);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
        <h2 className="mb-1 font-headline-md text-primary">{plano.nome}</h2>
        <p className="mb-4 text-sm text-on-surface-variant">
          {resumo.naoComecou ? "Começa em breve." : `Dia ${resumo.dia} de ${resumo.dias}`} · {resumo.lidos} de{" "}
          {resumo.total} capítulos ({percentual}%)
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={resumo.total}
          aria-valuenow={resumo.lidos}
          aria-label="Progresso do plano"
          className="h-2 overflow-hidden rounded-full bg-surface-container"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${percentual}%` }} />
        </div>
        {resumo.concluido && (
          <p role="status" className="mt-4 font-medium text-primary">
            Plano concluído. Deo gratias!
          </p>
        )}
        {resumo.passouDoPrazo && (
          <p className="mt-4 text-sm text-on-surface-variant">
            O prazo do plano passou, mas você pode continuar de onde parou: ainda faltam {resumo.total - resumo.lidos}{" "}
            capítulos.
          </p>
        )}
      </section>

      {!resumo.concluido && resumo.hoje.length > 0 && (
        <section aria-labelledby="leitura-de-hoje">
          <h2 id="leitura-de-hoje" className="mb-3 font-headline-md text-primary">Leitura de hoje</h2>
          <ul className="space-y-2">
            {resumo.hoje.map((i) => (
              <LinhaCapitulo key={i.posicao} item={i} aoAlternar={alternar} />
            ))}
          </ul>
        </section>
      )}

      {!resumo.concluido && resumo.atrasados > 0 && (
        <section aria-labelledby="em-atraso">
          <h2 id="em-atraso" className="mb-1 font-headline-md text-primary">Para pôr em dia</h2>
          <p className="mb-3 text-sm text-on-surface-variant">
            {resumo.atrasados} {resumo.atrasados === 1 ? "capítulo ficou" : "capítulos ficaram"} para trás. Sem pressa:
            leia no seu ritmo.
          </p>
          <ul className="space-y-2">
            {resumo.pendentes.slice(0, 8).map((i) => (
              <LinhaCapitulo key={i.posicao} item={i} aoAlternar={alternar} />
            ))}
          </ul>
          {resumo.pendentes.length > 8 && (
            <p className="mt-2 text-sm text-on-surface-variant">E mais {resumo.pendentes.length - 8} depois desses.</p>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => {
          if (window.confirm("Abandonar este plano? Seu progresso nele será perdido.")) {
            abandonar(hoje);
            toast("Plano abandonado");
          }
        }}
        className="text-sm text-on-surface-variant underline hover:text-on-surface"
      >
        Abandonar este plano
      </button>
    </div>
  );
}

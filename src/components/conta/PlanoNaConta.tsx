"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, BookOpen } from "lucide-react";
import { usePlanoLeitura } from "@/lib/client/hooks/biblia/usePlanoLeitura";
import { registrarLeitura } from "@/lib/client/leituraApi";
import { toast } from "@/lib/client/toast";
import { hojeEmBrasilia } from "@/lib/shared/novenas";
import { resumirPlano, type ItemDoDia, type LivroDoPlano } from "@/lib/shared/planoLeitura";
import { LinhaCapitulo, rotuloItem } from "@/components/biblia/planos/LinhaCapitulo";

/** O plano de leitura em andamento na página do usuário, com a leitura de hoje; sem plano, convida a começar um. */
export default function PlanoNaConta({ livros, className = "" }: { livros: LivroDoPlano[]; className?: string }) {
  const { status } = useSession();
  const { estado, definicao, capitulos, pronto, alternarLido, abandonar } = usePlanoLeitura(livros);

  const resumo = estado && definicao ? resumirPlano(definicao, capitulos, estado, hojeEmBrasilia()) : null;

  const alternar = (item: ItemDoDia) => {
    alternarLido(item.posicao);
    if (!item.lido) {
      toast(`${rotuloItem(item)} marcado como lido`);
      if (status === "authenticated") {
        void registrarLeitura({ tipo: "biblia", referencia: item.referencia }).catch(() => {});
      }
    }
  };

  const titulo = (
    <h2 className="font-headline-md text-primary mb-4 flex items-center gap-2">
      <BookOpen size={22} aria-hidden="true" /> Plano de leitura
    </h2>
  );

  if (!pronto) {
    return (
      <section className={className} aria-busy="true">
        {titulo}
        <p className="text-sm text-on-surface-variant">Carregando…</p>
      </section>
    );
  }

  if (!resumo || !definicao) {
    return (
      <section className={className}>
        {titulo}
        <p className="mb-4 text-sm text-on-surface-variant">
          Leia a Bíblia um pouco a cada dia: em um ano, só o Novo Testamento ou um plano montado por você.
        </p>
        <Link href="/biblia/planos" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          Escolher um plano <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const percentual = Math.round((resumo.lidos / Math.max(resumo.total, 1)) * 100);

  return (
    <section className={className} aria-label="Plano de leitura">
      {titulo}
      <p className="font-body-md text-on-surface">{definicao.nome}</p>
      <p className="mb-3 text-sm text-on-surface-variant">
        {resumo.concluido
          ? "Plano concluído. Deo gratias!"
          : `Dia ${resumo.dia} de ${resumo.dias} · ${resumo.lidos} de ${resumo.total} capítulos (${percentual}%)`}
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={resumo.total}
        aria-valuenow={resumo.lidos}
        aria-label="Progresso do plano de leitura"
        className="mb-5 h-2 overflow-hidden rounded-full bg-surface-container"
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${percentual}%` }} />
      </div>

      {!resumo.concluido && resumo.hoje.length > 0 && (
        <>
          <h3 className="mb-2 font-label-md text-secondary">Leitura de hoje</h3>
          <ul className="space-y-2">
            {resumo.hoje.map((i) => (
              <LinhaCapitulo key={i.posicao} item={i} aoAlternar={alternar} />
            ))}
          </ul>
        </>
      )}
      {!resumo.concluido && resumo.atrasados > 0 && (
        <p className="mt-3 text-sm text-on-surface-variant">
          {resumo.atrasados} {resumo.atrasados === 1 ? "capítulo" : "capítulos"} para pôr em dia.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/biblia/planos" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          Abrir o plano <ArrowRight size={16} aria-hidden="true" />
        </Link>
        {resumo.concluido && (
          <button
            type="button"
            onClick={() => abandonar(hojeEmBrasilia())}
            className="text-sm font-semibold text-primary underline hover:no-underline"
          >
            Começar outro plano
          </button>
        )}
      </div>
    </section>
  );
}

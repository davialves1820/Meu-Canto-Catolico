"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { usePlanoLeitura } from "@/lib/client/hooks/biblia/usePlanoLeitura";
import { registrarLeitura } from "@/lib/client/leituraApi";
import { toast } from "@/lib/client/toast";
import { hojeEmBrasilia } from "@/lib/shared/novenas";
import { PLANOS, resumirPlano, type ItemDoDia, type LivroDoPlano } from "@/lib/shared/planoLeitura";
import PlanosConcluidosLista from "./PlanosConcluidosLista";
import FormPlanoPersonalizado from "./FormPlanoPersonalizado";
import { LinhaCapitulo, rotuloItem } from "./LinhaCapitulo";

export default function PlanosLeitura({ livros }: { livros: LivroDoPlano[] }) {
  const { status } = useSession();
  const { estado, definicao, capitulos, pronto, iniciar, iniciarPersonalizado, alternarLido, abandonar } =
    usePlanoLeitura(livros);
  const [montando, setMontando] = useState(false);
  const hoje = hojeEmBrasilia();

  const resumo = estado && definicao ? resumirPlano(definicao, capitulos, estado, hoje) : null;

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

  if (!estado || !definicao || !resumo) {
    return (
      <div className="space-y-6">
        <ul className="grid gap-4 md:grid-cols-2">
          {PLANOS.map((p) => (
            <li key={p.slug} className="flex flex-col rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
              <h2 className="mb-1 font-headline-md text-primary">{p.nome}</h2>
              <p className="mb-4 flex-1 text-sm text-on-surface-variant">{p.descricao}</p>
              <button
                type="button"
                onClick={() => {
                  iniciar(p.slug, hoje);
                  toast(`Plano iniciado: ${p.nome}`);
                }}
                className="self-start rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90"
              >
                Começar hoje
              </button>
            </li>
          ))}
          <li className="flex flex-col rounded-2xl border border-dashed border-primary/50 bg-surface-container-lowest p-6">
            <h2 className="mb-1 font-headline-md text-primary">Plano personalizado</h2>
            <p className="mb-4 flex-1 text-sm text-on-surface-variant">
              Escolha os livros que quer ler e o prazo, e a leitura de cada dia é calculada para você.
            </p>
            <button
              type="button"
              onClick={() => setMontando((v) => !v)}
              aria-expanded={montando}
              className="self-start rounded-xl border border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary hover:text-on-primary"
            >
              {montando ? "Fechar" : "Montar o meu plano"}
            </button>
          </li>
        </ul>

        {montando && (
          <FormPlanoPersonalizado
            livros={livros}
            aoCriar={(dados) => {
              if (iniciarPersonalizado(dados, hoje)) toast(`Plano iniciado: ${dados.nome}`);
              else toast.erro("Não foi possível criar o plano. Confira os dados.");
            }}
          />
        )}

        <PlanosConcluidosLista />
      </div>
    );
  }

  const percentual = Math.round((resumo.lidos / Math.max(resumo.total, 1)) * 100);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
        <h2 className="mb-1 font-headline-md text-primary">{definicao.nome}</h2>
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

      <div className="grid items-start gap-8 lg:grid-cols-2">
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
              {resumo.atrasados} {resumo.atrasados === 1 ? "capítulo ficou" : "capítulos ficaram"} para trás. Sem
              pressa: leia no seu ritmo.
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
      </div>

      {resumo.concluido ? (
        // O plano já foi para o histórico de planos concluídos: nada a perder ao passar para outro.
        <button
          type="button"
          onClick={() => abandonar(hoje)}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90"
        >
          Começar outro plano
        </button>
      ) : (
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
      )}
    </div>
  );
}

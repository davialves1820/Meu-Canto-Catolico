"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  DIAS_MAXIMO_PERSONALIZADO,
  NOME_MAXIMO_PERSONALIZADO,
  diasParaRitmo,
  type LivroDoPlano,
} from "@/lib/shared/planoLeitura";

interface Props {
  livros: LivroDoPlano[];
  aoCriar: (dados: { nome: string; livros: string[]; dias: number }) => void;
}

type Modo = "dias" | "ritmo";

/** Monta um plano próprio: quais livros ler e em quantos dias (ou quantos capítulos por dia). */
export default function FormPlanoPersonalizado({ livros, aoCriar }: Props) {
  const [nome, setNome] = useState("");
  const [escolhidos, setEscolhidos] = useState<Set<string>>(new Set());
  const [modo, setModo] = useState<Modo>("dias");
  const [valor, setValor] = useState(30);

  const total = useMemo(
    () => livros.filter((l) => escolhidos.has(l.slug)).reduce((soma, l) => soma + l.capitulos.length, 0),
    [livros, escolhidos]
  );
  const dias = modo === "dias" ? valor : diasParaRitmo(total, valor);
  const valido = escolhidos.size > 0 && Number.isInteger(dias) && dias >= 1 && dias <= DIAS_MAXIMO_PERSONALIZADO;
  const porDia = total > 0 && dias > 0 ? (total / dias).toFixed(1).replace(".", ",").replace(",0", "") : "0";

  const definir = (slugs: string[]) => setEscolhidos(new Set(slugs));
  const alternar = (slug: string) =>
    setEscolhidos((atual) => {
      const novo = new Set(atual);
      if (novo.has(slug)) novo.delete(slug);
      else novo.add(slug);
      return novo;
    });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!valido) return;
    aoCriar({
      nome: nome.trim() || "Meu plano",
      // Na ordem da Bíblia, não na ordem dos cliques.
      livros: livros.filter((l) => escolhidos.has(l.slug)).map((l) => l.slug),
      dias,
    });
  };

  const grupo = (titulo: string, lista: LivroDoPlano[]) => (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-on-surface">{titulo}</legend>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-1">
        {lista.map((l) => (
          <label key={l.slug} className="flex items-center gap-2 py-1 text-sm text-on-surface">
            <input
              type="checkbox"
              checked={escolhidos.has(l.slug)}
              onChange={() => alternar(l.slug)}
              className="h-4 w-4 accent-primary"
            />
            {l.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const botaoAtalho = "rounded-full border border-outline-variant px-3 py-1 text-xs font-medium text-on-surface hover:border-primary hover:text-primary";

  return (
    <form onSubmit={enviar} className="space-y-6 rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
      <div>
        <label htmlFor="nome-plano" className="mb-1 block text-sm font-semibold text-on-surface">
          Nome do plano <span className="font-normal text-on-surface-variant">(opcional)</span>
        </label>
        <input
          id="nome-plano"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={NOME_MAXIMO_PERSONALIZADO}
          placeholder="Meu plano"
          className="w-full rounded-xl border border-outline-variant bg-background px-4 py-2.5 text-sm text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-on-surface">O que ler</p>
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" className={botaoAtalho} onClick={() => definir(livros.map((l) => l.slug))}>Bíblia toda</button>
          <button type="button" className={botaoAtalho} onClick={() => definir(livros.filter((l) => !l.nt).map((l) => l.slug))}>Antigo Testamento</button>
          <button type="button" className={botaoAtalho} onClick={() => definir(livros.filter((l) => l.nt).map((l) => l.slug))}>Novo Testamento</button>
          <button type="button" className={botaoAtalho} onClick={() => definir([])}>Limpar</button>
        </div>
        <details className="rounded-xl border border-outline-variant/60 p-4">
          <summary className="cursor-pointer text-sm font-medium text-primary">
            Escolher livros ({escolhidos.size} selecionado{escolhidos.size === 1 ? "" : "s"})
          </summary>
          <div className="mt-4 space-y-5">
            {grupo("Antigo Testamento", livros.filter((l) => !l.nt))}
            {grupo("Novo Testamento", livros.filter((l) => l.nt))}
          </div>
        </details>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-on-surface">Prazo</legend>
        <div className="flex flex-wrap items-center gap-4 text-sm text-on-surface">
          <label className="flex items-center gap-2">
            <input type="radio" name="modo" checked={modo === "dias"} onChange={() => { setModo("dias"); setValor(30); }} className="accent-primary" />
            Terminar em
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="modo" checked={modo === "ritmo"} onChange={() => { setModo("ritmo"); setValor(3); }} className="accent-primary" />
            Ler por dia
          </label>
          <label className="flex items-center gap-2">
            <span className="sr-only">{modo === "dias" ? "Quantidade de dias" : "Capítulos por dia"}</span>
            <input
              type="number"
              min={1}
              max={modo === "dias" ? DIAS_MAXIMO_PERSONALIZADO : 200}
              value={valor}
              onChange={(e) => setValor(Math.floor(Number(e.target.value)))}
              className="w-24 rounded-xl border border-outline-variant bg-background px-3 py-2 text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            />
            {modo === "dias" ? "dias" : "capítulos"}
          </label>
        </div>
        <p className="mt-3 text-sm text-on-surface-variant" aria-live="polite">
          {total === 0
            ? "Escolha ao menos um livro."
            : dias > DIAS_MAXIMO_PERSONALIZADO
              ? `O prazo máximo é de ${DIAS_MAXIMO_PERSONALIZADO} dias.`
              : `${total} capítulos em ${dias} dias, cerca de ${porDia} por dia.`}
        </p>
      </fieldset>

      <button
        type="submit"
        disabled={!valido}
        className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-50"
      >
        Criar e começar hoje
      </button>
    </form>
  );
}

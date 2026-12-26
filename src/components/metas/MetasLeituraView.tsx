"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pause, Pencil, Play, Target, Trash2 } from "lucide-react";
import {
  atualizarMetaLeitura,
  criarMetaLeitura,
  excluirMetaLeitura,
  listarMetasLeitura,
  type MetaLeituraComProgresso,
} from "@/lib/client/leituraApi";
import { fusoDoUsuario } from "@/lib/client/historicoApi";
import { diaNoFuso, formatarDia } from "@/lib/shared/historico";
import {
  LIMITES_LEITURA,
  ROTULO_LEITURA,
  TIPOS_LEITURA,
  descreverMetaLeitura,
  validarMetaLeitura,
  type DadosMetaLeitura,
  type LivroCatalogo,
} from "@/lib/shared/leitura";

const campo =
  "w-full rounded-xl border border-outline-variant/40 bg-surface-container-low px-4 py-2.5 font-body-md text-on-surface";

/** Livro do formulário: só o necessário para escolher e somar capítulos. */
export type LivroParaMeta = Pick<LivroCatalogo, "slug" | "nome"> & { total: number };

interface Rascunho {
  tipo: string;
  livro: string;
  modalidade: string;
  quantidade: string;
  inicio: string;
  fim: string;
}

function FormularioMeta({
  inicial,
  livros,
  prazoAtual,
  rotuloSalvar,
  aoSalvar,
  aoCancelar,
}: {
  inicial: Rascunho;
  livros: LivroParaMeta[];
  /** Prazo já salvo: só um prazo novo é conferido contra a data de hoje. */
  prazoAtual: string | null;
  rotuloSalvar: string;
  aoSalvar: (meta: DadosMetaLeitura) => Promise<void>;
  aoCancelar?: () => void;
}) {
  const [r, setR] = useState(inicial);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const mudar = (parte: Partial<Rascunho>) => setR((atual) => ({ ...atual, ...parte }));

  const biblia = r.tipo === "biblia";
  const prazo = r.modalidade === "prazo";
  const totalCapitulos = r.livro
    ? (livros.find((l) => l.slug === r.livro)?.total ?? 0)
    : livros.reduce((soma, l) => soma + l.total, 0);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const meta = {
      tipo: r.tipo,
      livro: biblia && r.livro ? r.livro : null,
      // No prazo a quantidade é o total de capítulos: o servidor calcula de novo.
      quantidade: prazo ? totalCapitulos : Number(r.quantidade),
      frequencia: r.modalidade,
      inicio: r.inicio,
      fim: r.fim || null,
    } as DadosMetaLeitura;
    const hoje = meta.fim !== prazoAtual ? diaNoFuso(new Date(), fusoDoUsuario()) : undefined;
    const problema = validarMetaLeitura(meta, hoje);
    if (problema) {
      setErro(problema);
      return;
    }
    setOcupado(true);
    setErro("");
    try {
      await aoSalvar(meta);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar a meta.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Conteúdo</span>
          <select
            className={campo}
            value={r.tipo}
            onChange={(e) =>
              mudar({
                tipo: e.target.value,
                // Livro e prazo só existem para a Bíblia.
                ...(e.target.value === "biblia" ? {} : { livro: "", modalidade: prazo ? "diaria" : r.modalidade }),
              })
            }
          >
            {TIPOS_LEITURA.map((t) => (
              <option key={t} value={t}>
                {ROTULO_LEITURA[t]}
              </option>
            ))}
          </select>
        </label>
        {biblia && (
          <label className="block">
            <span className="mb-1 block font-label-sm text-on-surface-variant">Livro</span>
            <select className={campo} value={r.livro} onChange={(e) => mudar({ livro: e.target.value })}>
              <option value="">{prazo ? "A Bíblia toda" : "Qualquer livro"}</option>
              {livros.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Frequência</span>
          <select className={campo} value={r.modalidade} onChange={(e) => mudar({ modalidade: e.target.value })}>
            <option value="diaria">Por dia</option>
            <option value="semanal">Por semana</option>
            {biblia && <option value="prazo">Concluir até uma data</option>}
          </select>
        </label>
        {prazo ? (
          <p className="self-end pb-2.5 font-body-md text-on-surface-variant">
            Total: <strong className="text-primary">{totalCapitulos}</strong> capítulos
          </p>
        ) : (
          <label className="block">
            <span className="mb-1 block font-label-sm text-on-surface-variant">Quantidade</span>
            <input
              className={campo}
              type="number"
              inputMode="numeric"
              min={1}
              max={LIMITES_LEITURA.quantidadeMaxima}
              value={r.quantidade}
              onChange={(e) => mudar({ quantidade: e.target.value })}
            />
          </label>
        )}
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Início</span>
          <input className={campo} type="date" value={r.inicio} onChange={(e) => mudar({ inicio: e.target.value })} />
        </label>
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">{prazo ? "Prazo final" : "Fim (opcional)"}</span>
          <input className={campo} type="date" value={r.fim} min={r.inicio} onChange={(e) => mudar({ fim: e.target.value })} />
        </label>
      </div>
      {erro && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={ocupado}
          className="rounded-full bg-primary px-6 py-2.5 font-label-md text-on-primary hover:bg-primary/90 disabled:opacity-60"
        >
          {rotuloSalvar}
        </button>
        {aoCancelar && (
          <button type="button" onClick={aoCancelar} className="font-label-sm text-on-surface-variant hover:text-primary">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

function CartaoMeta({
  meta,
  livros,
  aoMudar,
  aoErro,
}: {
  meta: MetaLeituraComProgresso;
  livros: LivroParaMeta[];
  aoMudar: () => void;
  aoErro: (m: string) => void;
}) {
  const [editando, setEditando] = useState(false);
  const { progresso } = meta;
  const prazo = meta.frequencia === "prazo";
  const rotuloPeriodo = prazo ? "até o prazo" : meta.frequencia === "diaria" ? "hoje" : "nesta semana";

  async function executar(acao: () => Promise<unknown>) {
    try {
      await acao();
      aoMudar();
    } catch (e) {
      aoErro(e instanceof Error ? e.message : "Algo deu errado.");
    }
  }

  const situacao = meta.pausada
    ? "Pausada"
    : progresso.situacao === "futura"
      ? `Começa em ${formatarDia(meta.inicio)}`
      : progresso.situacao === "encerrada"
        ? progresso.concluida
          ? "Meta cumprida!"
          : prazo
            ? `Prazo encerrado: ${progresso.feito} de ${progresso.alvo} capítulos`
            : "Encerrada"
        : progresso.concluida
          ? prazo
            ? "Meta cumprida!"
            : `Meta cumprida ${rotuloPeriodo}!`
          : `${progresso.feito} de ${progresso.alvo} ${prazo ? "capítulos" : "lidos"} ${prazo ? "" : rotuloPeriodo}`.trim();

  const titulo = descreverMetaLeitura(meta, meta.livroNome);

  return (
    <li className={`rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 ${meta.pausada ? "opacity-70" : ""}`}>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-headline-sm text-primary">{titulo}</p>
          <p className="font-label-sm text-on-surface-variant">
            {ROTULO_LEITURA[meta.tipo]} · desde {formatarDia(meta.inicio)}
            {meta.fim && !prazo ? ` até ${formatarDia(meta.fim)}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => executar(() => atualizarMetaLeitura(meta.id, { pausada: !meta.pausada }))}
            className="rounded-full p-2 text-on-surface-variant hover:bg-black/5 hover:text-primary dark:hover:bg-white/10"
            aria-label={meta.pausada ? "Retomar meta" : "Pausar meta"}
            title={meta.pausada ? "Retomar meta" : "Pausar meta"}
          >
            {meta.pausada ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => setEditando((v) => !v)}
            className="rounded-full p-2 text-on-surface-variant hover:bg-black/5 hover:text-primary dark:hover:bg-white/10"
            aria-label="Editar meta"
            title="Editar meta"
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Excluir esta meta? O seu histórico de leitura não será apagado.")) {
                void executar(() => excluirMetaLeitura(meta.id));
              }
            }}
            className="rounded-full p-2 text-on-surface-variant hover:bg-black/5 hover:text-destructive dark:hover:bg-white/10"
            aria-label="Excluir meta"
            title="Excluir meta"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div
          role="progressbar"
          aria-label={titulo}
          aria-valuemin={0}
          aria-valuemax={progresso.alvo}
          aria-valuenow={Math.min(progresso.feito, progresso.alvo)}
          aria-valuetext={situacao}
          className="h-2.5 overflow-hidden rounded-full bg-surface-container-high"
        >
          <div
            className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-500"
            style={{ width: `${progresso.percentual}%` }}
          />
        </div>
        <p className="mt-2 font-label-sm text-on-surface-variant">{situacao}</p>
      </div>

      {editando && (
        <div className="mt-6 border-t border-outline-variant/30 pt-5">
          <FormularioMeta
            livros={livros}
            prazoAtual={meta.fim}
            inicial={{
              tipo: meta.tipo,
              livro: meta.livro ?? "",
              modalidade: meta.frequencia,
              quantidade: String(prazo ? 1 : meta.quantidade),
              inicio: meta.inicio,
              fim: meta.fim ?? "",
            }}
            rotuloSalvar="Salvar alterações"
            aoCancelar={() => setEditando(false)}
            aoSalvar={async (dados) => {
              await atualizarMetaLeitura(meta.id, dados);
              setEditando(false);
              aoMudar();
            }}
          />
        </div>
      )}
    </li>
  );
}

/** Metas de leitura: por dia, por semana ou para concluir a Bíblia (ou um livro) até uma data. */
export default function MetasLeituraView({ livros }: { livros: LivroParaMeta[] }) {
  const [metas, setMetas] = useState<MetaLeituraComProgresso[] | null>(null);
  const [erro, setErro] = useState("");
  const [criando, setCriando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setMetas((await listarMetasLeitura()).metas);
      setErro("");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar as metas.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void carregar();
  }, [carregar]);

  const hoje = diaNoFuso(new Date(), fusoDoUsuario());
  const nova: Rascunho = { tipo: "biblia", livro: "", modalidade: "diaria", quantidade: "1", inicio: hoje, fim: "" };

  return (
    <div className="space-y-8">
      {erro && (
        <div role="alert" className="rounded-2xl border border-destructive/30 p-5 text-on-surface-variant">
          {erro}{" "}
          <button type="button" onClick={carregar} className="text-primary underline hover:no-underline">
            Tentar novamente
          </button>
        </div>
      )}

      {metas === null && !erro && (
        <div className="space-y-3 animate-pulse" aria-busy="true" aria-label="Carregando metas">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-surface-container-high" />
          ))}
        </div>
      )}

      {metas && metas.length === 0 && !criando && (
        <div className="rounded-2xl border border-secondary/10 bg-surface-container-lowest px-6 py-12 text-center">
          <Target className="mx-auto mb-4 text-secondary" size={36} aria-hidden="true" />
          <p className="font-headline-sm text-primary mb-2">Nenhuma meta de leitura</p>
          <p className="mx-auto max-w-md font-body-md text-on-surface-variant">
            Crie uma meta como “3 capítulos da Bíblia por dia” ou “Ler o Evangelho de João até 31/01”.
          </p>
        </div>
      )}

      {metas && metas.length > 0 && (
        <ul className="space-y-3">
          {metas.map((m) => (
            <CartaoMeta key={m.id} meta={m} livros={livros} aoMudar={carregar} aoErro={setErro} />
          ))}
        </ul>
      )}

      {metas &&
        (criando ? (
          <section className="rounded-2xl border border-primary/30 bg-surface-container-lowest p-6" aria-label="Nova meta de leitura">
            <h2 className="mb-5 font-headline-sm text-primary">Nova meta de leitura</h2>
            <FormularioMeta
              livros={livros}
              prazoAtual={null}
              inicial={nova}
              rotuloSalvar="Criar meta"
              aoCancelar={() => setCriando(false)}
              aoSalvar={async (dados) => {
                await criarMetaLeitura(dados);
                setCriando(false);
                await carregar();
              }}
            />
          </section>
        ) : (
          <button
            type="button"
            onClick={() => setCriando(true)}
            className="rounded-full bg-primary px-6 py-3 font-label-md text-on-primary hover:bg-primary/90"
          >
            Criar meta
          </button>
        ))}
    </div>
  );
}

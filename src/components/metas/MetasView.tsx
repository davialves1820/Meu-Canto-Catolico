"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pause, Pencil, Play, Target, Trash2 } from "lucide-react";
import {
  atualizarMeta,
  criarMeta,
  excluirMeta,
  listarMetas,
  fusoDoUsuario,
  type MetaComProgresso,
} from "@/lib/client/historicoApi";
import {
  FREQUENCIAS,
  LIMITES,
  ROTULO_TIPO,
  TIPOS_ORACAO,
  descreverMeta,
  diaNoFuso,
  formatarDia,
  validarMeta,
  type DadosMeta,
} from "@/lib/shared/historico";

const campo =
  "w-full rounded-xl border border-outline-variant/40 bg-surface-container-low px-4 py-2.5 font-body-md text-on-surface";

interface Rascunho {
  tipo: string;
  quantidade: string;
  frequencia: string;
  inicio: string;
  fim: string;
}

function FormularioMeta({
  inicial,
  rotuloSalvar,
  aoSalvar,
  aoCancelar,
}: {
  inicial: Rascunho;
  rotuloSalvar: string;
  aoSalvar: (meta: DadosMeta) => Promise<void>;
  aoCancelar?: () => void;
}) {
  const [r, setR] = useState(inicial);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const mudar = (parte: Partial<Rascunho>) => setR((atual) => ({ ...atual, ...parte }));

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const meta = {
      tipo: r.tipo,
      quantidade: Number(r.quantidade),
      frequencia: r.frequencia,
      inicio: r.inicio,
      fim: r.fim || null,
    } as DadosMeta;
    const problema = validarMeta(meta);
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Tipo de oração</span>
          <select className={campo} value={r.tipo} onChange={(e) => mudar({ tipo: e.target.value })}>
            {TIPOS_ORACAO.map((t) => (
              <option key={t} value={t}>
                {ROTULO_TIPO[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Quantidade</span>
          <input
            className={campo}
            type="number"
            inputMode="numeric"
            min={1}
            max={LIMITES.quantidadeMaxima}
            value={r.quantidade}
            onChange={(e) => mudar({ quantidade: e.target.value })}
          />
        </label>
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Frequência</span>
          <select className={campo} value={r.frequencia} onChange={(e) => mudar({ frequencia: e.target.value })}>
            {FREQUENCIAS.map((f) => (
              <option key={f} value={f}>
                {f === "diaria" ? "Por dia" : "Por semana"}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Início</span>
          <input className={campo} type="date" value={r.inicio} onChange={(e) => mudar({ inicio: e.target.value })} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block font-label-sm text-on-surface-variant">Fim (opcional)</span>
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

function CartaoMeta({ meta, aoMudar, aoErro }: { meta: MetaComProgresso; aoMudar: () => void; aoErro: (m: string) => void }) {
  const [editando, setEditando] = useState(false);
  const { progresso } = meta;
  const rotuloPeriodo = meta.frequencia === "diaria" ? "hoje" : "nesta semana";

  async function executar(acao: () => Promise<unknown>) {
    try {
      await acao();
      aoMudar();
    } catch (e) {
      aoErro(e instanceof Error ? e.message : "Algo deu errado.");
    }
  }

  const situacao =
    meta.pausada
      ? "Pausada"
      : progresso.situacao === "futura"
        ? `Começa em ${formatarDia(meta.inicio)}`
        : progresso.situacao === "encerrada"
          ? "Encerrada"
          : progresso.concluida
            ? `Meta cumprida ${rotuloPeriodo}!`
            : `${progresso.feito} de ${progresso.alvo} ${rotuloPeriodo}`;

  return (
    <li className={`rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 ${meta.pausada ? "opacity-70" : ""}`}>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-headline-sm text-primary">{descreverMeta(meta)}</p>
          <p className="font-label-sm text-on-surface-variant">
            {ROTULO_TIPO[meta.tipo]} · desde {formatarDia(meta.inicio)}
            {meta.fim ? ` até ${formatarDia(meta.fim)}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => executar(() => atualizarMeta(meta.id, { pausada: !meta.pausada }))}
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
              if (window.confirm("Excluir esta meta? O seu histórico de orações não será apagado.")) {
                void executar(() => excluirMeta(meta.id));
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
          aria-label={descreverMeta(meta)}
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
            inicial={{
              tipo: meta.tipo,
              quantidade: String(meta.quantidade),
              frequencia: meta.frequencia,
              inicio: meta.inicio,
              fim: meta.fim ?? "",
            }}
            rotuloSalvar="Salvar alterações"
            aoCancelar={() => setEditando(false)}
            aoSalvar={async (dados) => {
              await atualizarMeta(meta.id, dados);
              setEditando(false);
              aoMudar();
            }}
          />
        </div>
      )}
    </li>
  );
}

/** "Minhas metas": cria, edita, pausa e exclui metas; o progresso vem do histórico de oração. */
export default function MetasView() {
  const [metas, setMetas] = useState<MetaComProgresso[] | null>(null);
  const [erro, setErro] = useState("");
  const [criando, setCriando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setMetas((await listarMetas()).metas);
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
  const novaMeta: Rascunho = { tipo: "rosario", quantidade: "1", frequencia: "diaria", inicio: hoje, fim: "" };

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
          <p className="font-headline-sm text-primary mb-2">Nenhuma meta ainda</p>
          <p className="mx-auto max-w-md font-body-md text-on-surface-variant">
            Crie uma meta como “1 terço por dia” ou “Liturgia Diária 5 vezes por semana” e acompanhe a sua constância.
          </p>
        </div>
      )}

      {metas && metas.length > 0 && (
        <ul className="space-y-3">
          {metas.map((m) => (
            <CartaoMeta key={m.id} meta={m} aoMudar={carregar} aoErro={setErro} />
          ))}
        </ul>
      )}

      {metas &&
        (criando ? (
          <section className="rounded-2xl border border-primary/30 bg-surface-container-lowest p-6" aria-label="Nova meta">
            <h2 className="mb-5 font-headline-sm text-primary">Nova meta</h2>
            <FormularioMeta
              inicial={novaMeta}
              rotuloSalvar="Criar meta"
              aoCancelar={() => setCriando(false)}
              aoSalvar={async (dados) => {
                await criarMeta(dados);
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


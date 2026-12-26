"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HandHeart, Pencil, Trash2 } from "lucide-react";
import { LIMITES, diaNoFuso, formatarDia, somarDias } from "@/lib/shared/historico";

/** O que as listas de histórico (orações, leituras) têm em comum. */
export interface RegistroHistorico {
  id: string;
  tipo: string;
  nome: string;
  anotacao: string | null;
  /** ISO 8601. */
  realizadoEm: string;
  /** AAAA-MM-DD no fuso do usuário. */
  dia: string;
}

export interface ConfigHistorico {
  tipos: readonly string[];
  rotuloTipo: (tipo: string) => string;
  listar: (filtro: { de?: string; tipo?: string }) => Promise<{ registros: RegistroHistorico[] }>;
  salvarAnotacao: (id: string, anotacao: string) => Promise<unknown>;
  excluir: (id: string) => Promise<unknown>;
  /** Mensagens do estado vazio. */
  vazio: { titulo: string; semFiltro: string; link: { href: string; rotulo: string } };
}

const PERIODOS = [
  { id: "7", rotulo: "7 dias" },
  { id: "30", rotulo: "30 dias" },
  { id: "todos", rotulo: "Tudo" },
] as const;

const campo =
  "rounded-xl border border-outline-variant/40 bg-surface-container-low px-4 py-2.5 font-label-sm text-on-surface";

function Registro({
  config,
  registro,
  aoMudar,
  aoExcluir,
}: {
  config: ConfigHistorico;
  registro: RegistroHistorico;
  aoMudar: (id: string, anotacao: string | null) => void;
  aoExcluir: (id: string) => void;
}) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(registro.anotacao ?? "");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  const hora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date(registro.realizadoEm));

  async function salvar() {
    setOcupado(true);
    setErro("");
    try {
      await config.salvarAnotacao(registro.id, texto);
      aoMudar(registro.id, texto.trim() || null);
      setEditando(false);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir() {
    if (!window.confirm(`Excluir "${registro.nome}" do histórico?`)) return;
    setOcupado(true);
    try {
      await config.excluir(registro.id);
      aoExcluir(registro.id);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível excluir.");
      setOcupado(false);
    }
  }

  return (
    <li className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-label-sm text-secondary">
            {config.rotuloTipo(registro.tipo)} · {hora}
          </p>
          <p className="font-headline-sm text-primary break-words">{registro.nome}</p>
          {!editando && registro.anotacao && (
            <p className="mt-2 whitespace-pre-line font-body-md text-on-surface-variant">{registro.anotacao}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => setEditando((v) => !v)}
            disabled={ocupado}
            className="rounded-full p-2 text-on-surface-variant hover:bg-black/5 hover:text-primary dark:hover:bg-white/10"
            aria-label={registro.anotacao ? "Editar anotação" : "Adicionar anotação"}
            title={registro.anotacao ? "Editar anotação" : "Adicionar anotação"}
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={excluir}
            disabled={ocupado}
            className="rounded-full p-2 text-on-surface-variant hover:bg-black/5 hover:text-destructive dark:hover:bg-white/10"
            aria-label="Excluir registro"
            title="Excluir registro"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {editando && (
        <div className="mt-4 space-y-3">
          <label className="sr-only" htmlFor={`anotacao-${registro.id}`}>
            Anotação
          </label>
          <textarea
            id={`anotacao-${registro.id}`}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={LIMITES.anotacao}
            rows={3}
            placeholder="Intenção, graça recebida, algo que você quer lembrar…"
            className={`${campo} w-full`}
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={salvar}
              disabled={ocupado}
              className="rounded-full bg-primary px-5 py-2 font-label-sm text-on-primary disabled:opacity-60"
            >
              Salvar
            </button>
            <button
              type="button"
              onClick={() => {
                setEditando(false);
                setTexto(registro.anotacao ?? "");
              }}
              className="font-label-sm text-on-surface-variant hover:text-primary"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      {erro && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {erro}
        </p>
      )}
    </li>
  );
}

/** Lista de registros por data (mais recentes primeiro), com filtros de período e tipo. */
export default function HistoricoLista({ config }: { config: ConfigHistorico }) {
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]["id"]>("30");
  const [tipo, setTipo] = useState("");
  const [registros, setRegistros] = useState<RegistroHistorico[] | null>(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    setRegistros(null);
    setErro("");
    const hoje = diaNoFuso(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone);
    const de = periodo === "todos" ? undefined : somarDias(hoje, -(Number(periodo) - 1));
    try {
      setRegistros((await config.listar({ de, tipo })).registros);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar o histórico.");
    }
  }, [periodo, tipo, config]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void carregar();
  }, [carregar]);

  const porDia = useMemo(() => {
    const grupos = new Map<string, RegistroHistorico[]>();
    for (const r of registros ?? []) grupos.set(r.dia, [...(grupos.get(r.dia) ?? []), r]);
    return [...grupos.entries()];
  }, [registros]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Período" className="flex gap-2">
          {PERIODOS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriodo(p.id)}
              aria-pressed={periodo === p.id}
              className={`rounded-xl border px-4 py-2.5 font-label-sm transition-colors ${
                periodo === p.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-outline-variant/30 bg-surface-container-low text-on-surface-variant hover:border-secondary/40"
              }`}
            >
              {p.rotulo}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="filtro-tipo">
          Tipo
        </label>
        <select id="filtro-tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className={campo}>
          <option value="">Todos os tipos</option>
          {config.tipos.map((t) => (
            <option key={t} value={t}>
              {config.rotuloTipo(t)}
            </option>
          ))}
        </select>
      </div>

      {erro && (
        <div role="alert" className="rounded-2xl border border-destructive/30 p-5 text-on-surface-variant">
          {erro}{" "}
          <button type="button" onClick={carregar} className="text-primary underline hover:no-underline">
            Tentar novamente
          </button>
        </div>
      )}

      {!erro && registros === null && (
        <div className="space-y-3 animate-pulse" aria-busy="true" aria-label="Carregando histórico">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-surface-container-high" />
          ))}
        </div>
      )}

      {registros && registros.length === 0 && (
        <div className="rounded-2xl border border-secondary/10 bg-surface-container-lowest px-6 py-12 text-center">
          <HandHeart className="mx-auto mb-4 text-secondary" size={36} aria-hidden="true" />
          <p className="font-headline-sm text-primary mb-2">{config.vazio.titulo}</p>
          <p className="mx-auto max-w-md font-body-md text-on-surface-variant mb-6">
            {tipo || periodo !== "todos"
              ? "Nada registrado neste filtro. Tente outro período ou tipo."
              : config.vazio.semFiltro}
          </p>
          <Link href={config.vazio.link.href} className="text-primary underline hover:no-underline">
            {config.vazio.link.rotulo}
          </Link>
        </div>
      )}

      <div className="space-y-10">
        {porDia.map(([dia, itens]) => (
          <section key={dia} aria-label={formatarDia(dia)}>
            <h2 className="mb-4 font-label-md text-secondary">{formatarDia(dia)}</h2>
            <ul className="space-y-3">
              {itens.map((r) => (
                <Registro
                  config={config}
                  key={r.id}
                  registro={r}
                  aoMudar={(id, anotacao) =>
                    setRegistros((lista) => lista?.map((x) => (x.id === id ? { ...x, anotacao } : x)) ?? null)
                  }
                  aoExcluir={(id) => setRegistros((lista) => lista?.filter((x) => x.id !== id) ?? null)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

"use client";

import type { DadosMeta, TipoOracao } from "@/lib/shared/historico";
import type { RegistroHistorico } from "@/lib/server/services/historicoOracao";
import type { MetaComProgresso } from "@/lib/server/services/metasOracao";

export type { RegistroHistorico, MetaComProgresso };

/** Fuso do aparelho, ex.: "America/Sao_Paulo". */
export const fusoDoUsuario = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export class ErroApi extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function chamar<T>(url: string, init?: RequestInit): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ErroApi("Sem conexão. Tente novamente em instantes.", 0);
  }
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new ErroApi(corpo.error ?? "Algo deu errado. Tente novamente.", resposta.status);
  return corpo as T;
}

export const json = (corpo: unknown) => JSON.stringify(corpo);

export const registrarOracao = (dados: { tipo: TipoOracao; referencia: string; nome: string; anotacao?: string }) =>
  chamar<{ registro: RegistroHistorico; duplicado: boolean }>("/api/historico", {
    method: "POST",
    body: json({ ...dados, fuso: fusoDoUsuario() }),
  });

export const listarHistorico = (filtro: { de?: string; ate?: string; tipo?: string }) => {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filtro)) if (v) params.set(k, v);
  return chamar<{ registros: RegistroHistorico[] }>(`/api/historico?${params}`);
};

export const salvarAnotacao = (id: string, anotacao: string) =>
  chamar<{ ok: true }>(`/api/historico/${id}`, { method: "PATCH", body: json({ anotacao }) });

export const excluirRegistro = (id: string) => chamar<{ ok: true }>(`/api/historico/${id}`, { method: "DELETE" });

export const listarMetas = () =>
  chamar<{ metas: MetaComProgresso[] }>(`/api/metas?${new URLSearchParams({ fuso: fusoDoUsuario() })}`);

export const criarMeta = (meta: DadosMeta) => chamar<{ id: string }>("/api/metas", { method: "POST", body: json(meta) });

export const atualizarMeta = (id: string, alteracoes: Partial<DadosMeta> & { pausada?: boolean }) =>
  chamar<{ ok: true }>(`/api/metas/${id}`, { method: "PATCH", body: json(alteracoes) });

export const excluirMeta = (id: string) => chamar<{ ok: true }>(`/api/metas/${id}`, { method: "DELETE" });

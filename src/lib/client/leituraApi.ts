"use client";

import type { PontoDeLeitura } from "@/lib/server/services/conteudoLeitura";
import type { RegistroLeitura } from "@/lib/server/services/historicoLeitura";
import type { MetaLeituraComProgresso } from "@/lib/server/services/metasLeitura";
import type { DadosMetaLeitura, TipoLeitura } from "@/lib/shared/leitura";
import { chamar, fusoDoUsuario, json } from "./historicoApi";

export type { PontoDeLeitura, RegistroLeitura, MetaLeituraComProgresso };

export const registrarLeitura = (dados: { tipo: TipoLeitura; referencia: string; anotacao?: string }) =>
  chamar<{ registro: RegistroLeitura; duplicado: boolean }>("/api/leituras", {
    method: "POST",
    body: json({ ...dados, fuso: fusoDoUsuario() }),
  });

export const listarLeituras = (filtro: { de?: string; ate?: string; tipo?: string }) => {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filtro)) if (v) params.set(k, v);
  return chamar<{ registros: RegistroLeitura[] }>(`/api/leituras?${params}`);
};

export const salvarAnotacaoLeitura = (id: string, anotacao: string) =>
  chamar<{ ok: true }>(`/api/leituras/${id}`, { method: "PATCH", body: json({ anotacao }) });

export const excluirLeitura = (id: string) => chamar<{ ok: true }>(`/api/leituras/${id}`, { method: "DELETE" });

export const buscarPontosDeLeitura = () => chamar<{ pontos: PontoDeLeitura[] }>("/api/leituras/continuar");

export const listarMetasLeitura = () =>
  chamar<{ metas: MetaLeituraComProgresso[] }>(`/api/metas-leitura?${new URLSearchParams({ fuso: fusoDoUsuario() })}`);

export const criarMetaLeitura = (meta: DadosMetaLeitura) =>
  chamar<{ id: string }>("/api/metas-leitura", { method: "POST", body: json({ ...meta, fuso: fusoDoUsuario() }) });

export const atualizarMetaLeitura = (id: string, alteracoes: Partial<DadosMetaLeitura> & { pausada?: boolean }) =>
  chamar<{ ok: true }>(`/api/metas-leitura/${id}`, {
    method: "PATCH",
    body: json({ ...alteracoes, fuso: fusoDoUsuario() }),
  });

export const excluirMetaLeitura = (id: string) => chamar<{ ok: true }>(`/api/metas-leitura/${id}`, { method: "DELETE" });

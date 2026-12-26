import { getPrisma } from "@/lib/server/prisma";
import { diaNoFuso, inicioDaSemana, type ProgressoMeta } from "@/lib/shared/historico";
import {
  LIMITES_LEITURA,
  calcularProgressoLeitura,
  validarMetaLeitura,
  type DadosMetaLeitura,
  type FrequenciaLeitura,
  type TipoLeitura,
} from "@/lib/shared/leitura";
import { catalogoBiblia, totalCapitulosBiblia } from "./conteudoLeitura";
import { leiturasDesde } from "./historicoLeitura";

export interface MetaLeituraComProgresso extends DadosMetaLeitura {
  id: string;
  pausada: boolean;
  /** Nome do livro, quando a meta é de um livro da Bíblia. */
  livroNome: string | null;
  progresso: ProgressoMeta;
}

type Linha = {
  id: string;
  tipo: string;
  livro: string | null;
  quantidade: number;
  frequencia: string;
  inicio: string;
  fim: string | null;
  pausada: boolean;
};

const SELECAO = { id: true, tipo: true, livro: true, quantidade: true, frequencia: true, inicio: true, fim: true, pausada: true } as const;

function banco() {
  const db = getPrisma();
  if (!db) throw new Error("Banco de dados não configurado.");
  return db;
}

const dados = (l: Linha): DadosMetaLeitura => ({
  tipo: l.tipo as TipoLeitura,
  livro: l.livro,
  quantidade: l.quantidade,
  frequencia: l.frequencia as FrequenciaLeitura,
  inicio: l.inicio,
  fim: l.fim,
});

export async function listarMetasLeitura(userId: string, fuso: string): Promise<MetaLeituraComProgresso[]> {
  const metas = await banco().metaLeitura.findMany({ where: { userId }, orderBy: { criadaEm: "asc" }, select: SELECAO });
  if (metas.length === 0) return [];

  const hoje = diaNoFuso(new Date(), fuso);
  // Por dia ou semana só olham a semana corrente; metas com prazo olham desde o início delas.
  const desde = metas.reduce(
    (menor, m) => (m.frequencia === "prazo" && m.inicio < menor ? m.inicio : menor),
    inicioDaSemana(hoje)
  );
  const [leituras, catalogo] = await Promise.all([leiturasDesde(userId, desde), catalogoBiblia()]);

  return metas.map((m) => ({
    id: m.id,
    ...dados(m),
    pausada: m.pausada,
    livroNome: catalogo.find((l) => l.slug === m.livro)?.nome ?? null,
    progresso: calcularProgressoLeitura(dados(m), leituras, hoje),
  }));
}

/** Erro de validação com mensagem própria para mostrar ao usuário. */
export class MetaLeituraInvalida extends Error {}

/** Numa meta com prazo a quantidade não é digitada: é o total de capítulos do livro (ou da Bíblia). */
async function completar(meta: DadosMetaLeitura): Promise<DadosMetaLeitura> {
  if (meta.frequencia !== "prazo") return meta;
  const total = await totalCapitulosBiblia(meta.livro);
  if (total === null) throw new MetaLeituraInvalida("Livro da Bíblia não encontrado.");
  return { ...meta, quantidade: total };
}

export async function criarMetaLeitura(userId: string, bruta: DadosMetaLeitura, fuso: string): Promise<string> {
  const meta = await completar(bruta);
  const erro = validarMetaLeitura(meta, diaNoFuso(new Date(), fuso));
  if (erro) throw new MetaLeituraInvalida(erro);

  const db = banco();
  if ((await db.metaLeitura.count({ where: { userId } })) >= LIMITES_LEITURA.metasPorUsuario) {
    throw new MetaLeituraInvalida(`Você pode ter até ${LIMITES_LEITURA.metasPorUsuario} metas de leitura.`);
  }
  const criada = await db.metaLeitura.create({ data: { userId, ...meta }, select: { id: true } });
  return criada.id;
}

/**
 * Atualiza só o que veio, validando a meta como ficará no fim. O prazo só é conferido contra
 * "hoje" quando muda: pausar ou renomear uma meta já vencida continua possível.
 * Retorna false se a meta não for do usuário.
 */
export async function atualizarMetaLeitura(
  userId: string,
  id: string,
  alteracoes: Partial<DadosMetaLeitura> & { pausada?: boolean },
  fuso: string | null
): Promise<boolean> {
  const db = banco();
  const atual = await db.metaLeitura.findFirst({ where: { id, userId }, select: SELECAO });
  if (!atual) return false;

  const { pausada, ...resto } = alteracoes;
  const final = await completar({ ...dados(atual), ...resto });
  const prazoMudou = final.fim !== atual.fim;
  const hoje = prazoMudou && fuso ? diaNoFuso(new Date(), fuso) : undefined;
  const erro = validarMetaLeitura(final, hoje);
  if (erro) throw new MetaLeituraInvalida(erro);

  const { count } = await db.metaLeitura.updateMany({
    where: { id, userId },
    data: { ...final, ...(pausada === undefined ? {} : { pausada }) },
  });
  return count > 0;
}

/** Não mexe no histórico: o progresso é calculado a partir dele, a meta é só a régua. */
export async function excluirMetaLeitura(userId: string, id: string): Promise<boolean> {
  const { count } = await banco().metaLeitura.deleteMany({ where: { id, userId } });
  return count > 0;
}

import { getPrisma } from "@/lib/server/prisma";
import {
  LIMITES,
  calcularProgresso,
  diaNoFuso,
  inicioDaSemana,
  validarMeta,
  type DadosMeta,
  type ProgressoMeta,
  type TipoOracao,
  type Frequencia,
} from "@/lib/shared/historico";
import { registrosDesde } from "./historicoOracao";

export interface MetaComProgresso extends DadosMeta {
  id: string;
  pausada: boolean;
  progresso: ProgressoMeta;
}

type Linha = {
  id: string;
  tipo: string;
  quantidade: number;
  frequencia: string;
  inicio: string;
  fim: string | null;
  pausada: boolean;
};

const SELECAO = { id: true, tipo: true, quantidade: true, frequencia: true, inicio: true, fim: true, pausada: true } as const;

function banco() {
  const db = getPrisma();
  if (!db) throw new Error("Banco de dados não configurado.");
  return db;
}

const dados = (l: Linha): DadosMeta => ({
  tipo: l.tipo as TipoOracao,
  quantidade: l.quantidade,
  frequencia: l.frequencia as Frequencia,
  inicio: l.inicio,
  fim: l.fim,
});

export async function listarMetas(userId: string, fuso: string): Promise<MetaComProgresso[]> {
  const metas = await banco().metaOracao.findMany({
    where: { userId },
    orderBy: { criadaEm: "asc" },
    select: SELECAO,
  });
  if (metas.length === 0) return [];

  const hoje = diaNoFuso(new Date(), fuso);
  // O período mais longo é a semana corrente: nada anterior ao domingo dela entra na conta.
  const registros = await registrosDesde(userId, inicioDaSemana(hoje));

  return metas.map((m) => ({
    id: m.id,
    ...dados(m),
    pausada: m.pausada,
    progresso: calcularProgresso(dados(m), registros, hoje),
  }));
}

/** Erro de validação com mensagem própria para mostrar ao usuário. */
export class MetaInvalida extends Error {}

export async function criarMeta(userId: string, meta: DadosMeta): Promise<string> {
  const erro = validarMeta(meta);
  if (erro) throw new MetaInvalida(erro);

  const db = banco();
  if ((await db.metaOracao.count({ where: { userId } })) >= LIMITES.metasPorUsuario) {
    throw new MetaInvalida(`Você pode ter até ${LIMITES.metasPorUsuario} metas.`);
  }
  const criada = await db.metaOracao.create({ data: { userId, ...meta }, select: { id: true } });
  return criada.id;
}

/** Atualiza só o que veio, validando a meta como ficará no fim. Retorna false se não for do usuário. */
export async function atualizarMeta(
  userId: string,
  id: string,
  alteracoes: Partial<DadosMeta> & { pausada?: boolean }
): Promise<boolean> {
  const db = banco();
  const atual = await db.metaOracao.findFirst({ where: { id, userId }, select: SELECAO });
  if (!atual) return false;

  const { pausada, ...resto } = alteracoes;
  const final: DadosMeta = { ...dados(atual), ...resto };
  const erro = validarMeta(final);
  if (erro) throw new MetaInvalida(erro);

  const { count } = await db.metaOracao.updateMany({
    where: { id, userId },
    data: { ...final, ...(pausada === undefined ? {} : { pausada }) },
  });
  return count > 0;
}

/** Não mexe no histórico: o progresso é calculado a partir dele, a meta é só a régua. */
export async function excluirMeta(userId: string, id: string): Promise<boolean> {
  const { count } = await banco().metaOracao.deleteMany({ where: { id, userId } });
  return count > 0;
}

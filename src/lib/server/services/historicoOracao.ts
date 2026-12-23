import { getPrisma } from "@/lib/server/prisma";
import { LIMITES, diaNoFuso, type TipoOracao } from "@/lib/shared/historico";

export interface RegistroHistorico {
  id: string;
  tipo: string;
  referencia: string;
  nome: string;
  anotacao: string | null;
  /** ISO 8601. */
  realizadoEm: string;
  /** AAAA-MM-DD no fuso do usuário. */
  dia: string;
}

const SELECAO = { id: true, tipo: true, referencia: true, nome: true, anotacao: true, realizadoEm: true, dia: true } as const;

type Linha = {
  id: string;
  tipo: string;
  referencia: string;
  nome: string;
  anotacao: string | null;
  realizadoEm: Date;
  dia: string;
};

const paraRegistro = (l: Linha): RegistroHistorico => ({ ...l, realizadoEm: l.realizadoEm.toISOString() });

function banco() {
  const db = getPrisma();
  if (!db) throw new Error("Banco de dados não configurado.");
  return db;
}

interface NovoRegistro {
  tipo: TipoOracao;
  referencia: string;
  nome: string;
  anotacao: string | null;
  fuso: string;
}

/**
 * Registra uma oração. O mesmo item registrado de novo dentro da janela de duplicados
 * (cliques repetidos, duas abas) devolve o registro que já existe em vez de criar outro.
 */
export async function registrarOracao(
  userId: string,
  { tipo, referencia, nome, anotacao, fuso }: NovoRegistro
): Promise<{ registro: RegistroHistorico; duplicado: boolean }> {
  const db = banco();
  const agora = new Date();

  const recente = await db.historicoOracao.findFirst({
    where: { userId, tipo, referencia, realizadoEm: { gte: new Date(agora.getTime() - LIMITES.janelaDuplicadoMs) } },
    orderBy: { realizadoEm: "desc" },
    select: SELECAO,
  });
  if (recente) return { registro: paraRegistro(recente), duplicado: true };

  const criado = await db.historicoOracao.create({
    data: { userId, tipo, referencia, nome, anotacao, fuso, realizadoEm: agora, dia: diaNoFuso(agora, fuso) },
    select: SELECAO,
  });
  return { registro: paraRegistro(criado), duplicado: false };
}

interface Filtro {
  /** AAAA-MM-DD, inclusive. */
  de?: string;
  ate?: string;
  tipo?: TipoOracao;
  limite?: number;
}

export async function listarHistorico(userId: string, { de, ate, tipo, limite = 300 }: Filtro): Promise<RegistroHistorico[]> {
  const linhas = await banco().historicoOracao.findMany({
    where: {
      userId,
      ...(tipo ? { tipo } : {}),
      ...(de || ate ? { dia: { ...(de ? { gte: de } : {}), ...(ate ? { lte: ate } : {}) } } : {}),
    },
    orderBy: [{ dia: "desc" }, { realizadoEm: "desc" }],
    take: Math.min(limite, 500),
    select: SELECAO,
  });
  return linhas.map(paraRegistro);
}

/** Só registros do próprio usuário: o `userId` faz parte da condição, nunca só o id. */
export async function atualizarAnotacao(userId: string, id: string, anotacao: string | null): Promise<boolean> {
  const { count } = await banco().historicoOracao.updateMany({ where: { id, userId }, data: { anotacao } });
  return count > 0;
}

export async function excluirRegistro(userId: string, id: string): Promise<boolean> {
  const { count } = await banco().historicoOracao.deleteMany({ where: { id, userId } });
  return count > 0;
}

/** Registros recentes (tipo e dia) para calcular o progresso das metas. */
export async function registrosDesde(userId: string, dia: string): Promise<{ tipo: string; dia: string }[]> {
  return banco().historicoOracao.findMany({
    where: { userId, dia: { gte: dia } },
    select: { tipo: true, dia: true },
  });
}

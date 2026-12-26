import { getPrisma } from "@/lib/server/prisma";
import { LIMITES, diaNoFuso } from "@/lib/shared/historico";
import type { TipoLeitura } from "@/lib/shared/leitura";
import { proximoPonto, type PontoDeLeitura } from "./conteudoLeitura";

export interface RegistroLeitura {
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

type Linha = Omit<RegistroLeitura, "realizadoEm"> & { realizadoEm: Date };
const paraRegistro = (l: Linha): RegistroLeitura => ({ ...l, realizadoEm: l.realizadoEm.toISOString() });

function banco() {
  const db = getPrisma();
  if (!db) throw new Error("Banco de dados não configurado.");
  return db;
}

interface NovaLeitura {
  tipo: TipoLeitura;
  referencia: string;
  grupo: string | null;
  nome: string;
  anotacao: string | null;
  fuso: string;
}

/**
 * Registra uma leitura. A mesma leitura registrada de novo dentro da janela de duplicados
 * (cliques repetidos, duas abas) devolve o registro que já existe em vez de criar outro.
 */
export async function registrarLeitura(
  userId: string,
  { tipo, referencia, grupo, nome, anotacao, fuso }: NovaLeitura
): Promise<{ registro: RegistroLeitura; duplicado: boolean }> {
  const db = banco();
  const agora = new Date();

  const recente = await db.historicoLeitura.findFirst({
    where: { userId, tipo, referencia, realizadoEm: { gte: new Date(agora.getTime() - LIMITES.janelaDuplicadoMs) } },
    orderBy: { realizadoEm: "desc" },
    select: SELECAO,
  });
  if (recente) return { registro: paraRegistro(recente), duplicado: true };

  const criado = await db.historicoLeitura.create({
    data: { userId, tipo, referencia, grupo, nome, anotacao, fuso, realizadoEm: agora, dia: diaNoFuso(agora, fuso) },
    select: SELECAO,
  });
  return { registro: paraRegistro(criado), duplicado: false };
}

interface Filtro {
  /** AAAA-MM-DD, inclusive. */
  de?: string;
  ate?: string;
  tipo?: TipoLeitura;
  limite?: number;
}

export async function listarLeituras(userId: string, { de, ate, tipo, limite = 300 }: Filtro): Promise<RegistroLeitura[]> {
  const linhas = await banco().historicoLeitura.findMany({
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
export async function atualizarAnotacaoLeitura(userId: string, id: string, anotacao: string | null): Promise<boolean> {
  const { count } = await banco().historicoLeitura.updateMany({ where: { id, userId }, data: { anotacao } });
  return count > 0;
}

export async function excluirLeitura(userId: string, id: string): Promise<boolean> {
  const { count } = await banco().historicoLeitura.deleteMany({ where: { id, userId } });
  return count > 0;
}

/** Leituras (sem texto) a partir de um dia, para calcular o progresso das metas. */
export async function leiturasDesde(userId: string, dia: string) {
  return banco().historicoLeitura.findMany({
    where: { userId, dia: { gte: dia } },
    select: { tipo: true, referencia: true, grupo: true, dia: true },
  });
}

/** "Continuar lendo": o ponto seguinte à última leitura da Bíblia e do Catecismo. */
export async function continuarLendo(userId: string): Promise<PontoDeLeitura[]> {
  const db = banco();
  const pontos = await Promise.all(
    (["biblia", "catecismo"] as const).map(async (tipo) => {
      const ultima = await db.historicoLeitura.findFirst({
        where: { userId, tipo },
        orderBy: { realizadoEm: "desc" },
        select: { referencia: true },
      });
      return ultima ? proximoPonto(tipo, ultima.referencia) : null;
    })
  );
  return pontos.filter((p): p is PontoDeLeitura => p !== null);
}

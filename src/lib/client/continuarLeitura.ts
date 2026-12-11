import { TOTAL_PASSOS_ROSARIO } from "../rosario/sequencia";

/** Chaves do localStorage onde cada devoção guarda o progresso. */
export const CHAVE_BIBLIA = "progresso-biblia";
export const CHAVE_CATECISMO = "progresso-catecismo";
const BASE_ROSARIO = "rosario-progresso";
const PREFIXO_NOVENA = "novena-progresso:";

export type TipoAtalho = "biblia" | "catecismo" | "rosario" | "novena";

export interface AtalhoLeitura {
  tipo: TipoAtalho;
  href: string;
  rotulo: string;
  titulo: string;
  detalhe?: string;
  /** Epoch em ms, para ordenar do mais recente para o mais antigo. */
  quando: number;
}

export interface NovenaBasica {
  slug: string;
  titulo: string;
  totalDias: number;
}

/** Tudo o que o componente lê do armazenamento, já em texto (estável entre leituras iguais). */
export interface EntradaArmazenada {
  biblia: string | null;
  catecismo: string | null;
  /** Pares [chave, valor] de `rosario-progresso*` e `novena-progresso:*`. */
  devocoes: [string, string][];
}

function json(bruto: string | null): unknown {
  if (!bruto) return null;
  try {
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Progresso sem login usa a chave base; o de uma conta acrescenta "@<id>". */
function pertenceAoDono(chave: string, base: string, dono: string | null): boolean {
  return chave === (dono ? `${base}@${dono}` : base);
}

/** Aceita o formato atual ({ dados, atualizadoEm }) e o antigo (o valor solto). */
function abrirRegistro(bruto: unknown): { dados: unknown; atualizadoEm: number } {
  if (ehObjeto(bruto) && "dados" in bruto) {
    return { dados: bruto.dados, atualizadoEm: Number(bruto.atualizadoEm) || 0 };
  }
  return { dados: bruto, atualizadoEm: ehObjeto(bruto) ? Number(bruto.atualizadoEm) || 0 : 0 };
}

export function interpretarProgresso(
  entrada: EntradaArmazenada,
  novenas: NovenaBasica[],
  dono: string | null,
  /** Antes de saber quem está logado, só o que não depende da conta é mostrado. */
  contaPronta: boolean
): AtalhoLeitura[] {
  const atalhos: AtalhoLeitura[] = [];

  const b = json(entrada.biblia);
  if (ehObjeto(b) && typeof b.nomeLivro === "string" && Number.isInteger(b.capitulo)) {
    atalhos.push({
      tipo: "biblia",
      href: `/biblia/${encodeURIComponent(b.nomeLivro)}/${b.capitulo}`,
      rotulo: "Bíblia",
      titulo: `${b.nomeLivro} ${b.capitulo}`,
      quando: Number(b.dataHora) || 0,
    });
  }

  const c = json(entrada.catecismo);
  if (ehObjeto(c) && typeof c.slug === "string" && typeof c.titulo === "string") {
    atalhos.push({
      tipo: "catecismo",
      href: `/catecismo/${encodeURIComponent(c.slug)}`,
      rotulo: "Catecismo",
      titulo: c.titulo,
      quando: Number(c.dataHora) || 0,
    });
  }

  if (!contaPronta) return ordenar(atalhos);

  // Rosário: um terço em andamento (já começou e ainda não chegou ao fim).
  for (const [chave, valor] of entrada.devocoes) {
    if (!pertenceAoDono(chave, BASE_ROSARIO, dono)) continue;
    const { dados, atualizadoEm } = abrirRegistro(json(valor));
    if (!ehObjeto(dados) || typeof dados.passoIndex !== "number" || typeof dados.misterioSlug !== "string") continue;
    if (dados.passoIndex < 0 || dados.passoIndex >= TOTAL_PASSOS_ROSARIO - 1) continue;
    const slug = dados.misterioSlug;
    atalhos.push({
      tipo: "rosario",
      href: "/rosario",
      rotulo: "Rosário",
      titulo: `Mistérios ${slug.charAt(0).toUpperCase()}${slug.slice(1)}`,
      detalhe: `Conta ${dados.passoIndex + 1} de ${TOTAL_PASSOS_ROSARIO}`,
      quando: atualizadoEm,
    });
  }

  // Novena: a mais recente que já tem dias rezados e ainda não terminou.
  const porSlug = new Map(novenas.map((n) => [n.slug, n]));
  let melhor: AtalhoLeitura | null = null;
  for (const [chave, valor] of entrada.devocoes) {
    if (!chave.startsWith(PREFIXO_NOVENA)) continue;
    const base = dono && chave.endsWith(`@${dono}`) ? chave.slice(0, -(dono.length + 1)) : chave;
    if (!pertenceAoDono(chave, base, dono) || base.includes("@")) continue;
    const slug = base.slice(PREFIXO_NOVENA.length).split(":")[0];
    const novena = porSlug.get(slug);
    if (!novena) continue;

    const { dados, atualizadoEm } = abrirRegistro(json(valor));
    const dias = Array.isArray(dados) ? dados : ehObjeto(dados) && Array.isArray(dados.dias) ? dados.dias : [];
    if (dias.length === 0 || dias.length >= novena.totalDias) continue;

    if (!melhor || atualizadoEm > melhor.quando) {
      melhor = {
        tipo: "novena",
        href: `/novenas/${novena.slug}`,
        rotulo: "Novena",
        titulo: novena.titulo,
        detalhe: `${dias.length} de ${novena.totalDias} dias rezados`,
        quando: atualizadoEm,
      };
    }
  }
  if (melhor) atalhos.push(melhor);

  return ordenar(atalhos);
}

function ordenar(atalhos: AtalhoLeitura[]) {
  return atalhos.sort((a, b) => b.quando - a.quando).slice(0, 4);
}

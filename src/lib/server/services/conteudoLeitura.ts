import { cache } from "react";
import { getDadosBiblia } from "./biblia";
import { getIndiceCatecismo } from "./catecismo";
import { getSantoPorSlug } from "./santos";
import { diaValido, formatarDia, LIMITES } from "@/lib/shared/historico";
import {
  lerReferenciaBiblia,
  proximoCapituloBiblia,
  proximoSlug,
  slugLivro,
  type LivroCatalogo,
  type TipoLeitura,
} from "@/lib/shared/leitura";

/** Livros da Bíblia na ordem canônica, com os capítulos de cada um. */
export const catalogoBiblia = cache(async (): Promise<LivroCatalogo[]> => {
  const dados = await getDadosBiblia();
  return [...dados.antigoTestamento, ...dados.novoTestamento].map((livro) => ({
    slug: slugLivro(livro.nome),
    nome: livro.nome,
    capitulos: livro.capitulos.map((c) => c.capitulo),
  }));
});

const capitulosCatecismo = cache(async () => (await getIndiceCatecismo()).flatMap((parte) => parte.capitulos));

export async function totalCapitulosBiblia(livroSlug: string | null): Promise<number | null> {
  const catalogo = await catalogoBiblia();
  if (livroSlug === null) return catalogo.reduce((soma, l) => soma + l.capitulos.length, 0);
  return catalogo.find((l) => l.slug === livroSlug)?.capitulos.length ?? null;
}

const limitar = (texto: string) => texto.slice(0, LIMITES.nome);

/**
 * Confere no servidor que o conteúdo existe e define o nome que vai para o histórico, para que
 * ninguém grave leituras inventadas (e as metas só contem capítulos que existem de fato).
 */
export async function resolverLeitura(
  tipo: TipoLeitura,
  referencia: string
): Promise<{ nome: string; grupo: string | null } | null> {
  switch (tipo) {
    case "biblia": {
      const ref = lerReferenciaBiblia(referencia);
      const livro = ref && (await catalogoBiblia()).find((l) => l.slug === ref.livro);
      if (!ref || !livro || !livro.capitulos.includes(ref.capitulo)) return null;
      return { nome: `${livro.nome} ${ref.capitulo}`, grupo: livro.slug };
    }
    case "catecismo": {
      const slug = /^catecismo:([a-z0-9-]+)$/.exec(referencia)?.[1];
      const cap = slug ? (await capitulosCatecismo()).find((c) => c.slug === slug) : undefined;
      return cap ? { nome: limitar(`Catecismo — ${cap.titulo} (§${cap.inicio}–${cap.fim})`), grupo: null } : null;
    }
    case "liturgia": {
      const dia = /^liturgia:(\d{4}-\d{2}-\d{2})$/.exec(referencia)?.[1];
      return dia && diaValido(dia) ? { nome: `Liturgia Diária — ${formatarDia(dia)}`, grupo: null } : null;
    }
    case "santo": {
      const slug = /^santo:([a-z0-9_-]+)$/.exec(referencia)?.[1];
      const santo = slug ? await getSantoPorSlug(slug) : null;
      return santo ? { nome: limitar(santo.nome), grupo: null } : null;
    }
  }
}

export interface PontoDeLeitura {
  tipo: "biblia" | "catecismo";
  href: string;
  /** O que vem a seguir, ex.: "João 4". */
  titulo: string;
  /** O que foi lido por último, ex.: "Depois de João 3". */
  detalhe: string;
}

/** O ponto seguinte à última leitura registrada; null se não houver ou se a leitura já terminou. */
export async function proximoPonto(
  tipo: "biblia" | "catecismo",
  ultimaReferencia: string
): Promise<PontoDeLeitura | null> {
  if (tipo === "biblia") {
    const ref = lerReferenciaBiblia(ultimaReferencia);
    if (!ref) return null;
    const catalogo = await catalogoBiblia();
    const proximo = proximoCapituloBiblia(catalogo, ref.livro, ref.capitulo);
    if (!proximo) return null;
    const anterior = catalogo.find((l) => l.slug === ref.livro);
    return {
      tipo,
      href: `/biblia/${encodeURIComponent(proximo.livro.nome)}/${proximo.capitulo}`,
      titulo: `${proximo.livro.nome} ${proximo.capitulo}`,
      detalhe: `Depois de ${anterior?.nome} ${ref.capitulo}`,
    };
  }

  const slugAtual = /^catecismo:([a-z0-9-]+)$/.exec(ultimaReferencia)?.[1];
  if (!slugAtual) return null;
  const capitulos = await capitulosCatecismo();
  const seguinte = proximoSlug(capitulos.map((c) => c.slug), slugAtual);
  const proximo = capitulos.find((c) => c.slug === seguinte);
  const atual = capitulos.find((c) => c.slug === slugAtual);
  if (!proximo || !atual) return null;
  return { tipo, href: `/catecismo/${proximo.slug}`, titulo: proximo.titulo, detalhe: `Depois de ${atual.titulo}` };
}

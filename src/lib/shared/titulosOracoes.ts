import oracoesData from "@/data/oracoes.json";

export interface TituloOracao {
  slug: string;
  titulo: string;
}

/** Só slug e título de cada oração, para listar favoritas sem levar os textos ao navegador. */
export const TITULOS_ORACOES: TituloOracao[] = (oracoesData as { oracoes: TituloOracao[] }).oracoes.map(
  ({ slug, titulo }) => ({ slug, titulo })
);

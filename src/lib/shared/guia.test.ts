import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { ARTIGOS_GUIA, CATEGORIAS_GUIA } from "../../config/guia";
import { CATEQUESE } from "../../config/catequese";
import { buscarArtigosGuia, normalizarBuscaGuia } from "./guia";

const RAIZ = path.resolve(__dirname, "../..");
const PASTA = path.join(RAIZ, "data/guia");
const lerArtigo = (slug: string) => fs.readFileSync(path.join(PASTA, `${slug}.md`), "utf8");

/** Confere se um link interno aponta para uma página que existe no site. */
function existe(href: string): boolean {
  const caminho = href.split("#")[0];
  const guia = caminho.match(/^\/guia\/([^/]+)$/);
  if (guia) return ARTIGOS_GUIA.some((a) => a.slug === guia[1]);

  const catequese = caminho.match(/^\/catequese\/([^/]+)\/([^/]+)$/);
  if (catequese) {
    const secao = CATEQUESE.find((s) => s.id === catequese[1]);
    return !!secao?.itens.some((i) => i.slug === catequese[2]);
  }

  return fs.existsSync(path.join(RAIZ, "app", caminho, "page.tsx"));
}

describe("manifesto do Guia Prático", () => {
  it("cada artigo tem um arquivo e cada arquivo tem um artigo", () => {
    const arquivos = fs.readdirSync(PASTA).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));
    expect(arquivos.sort()).toEqual(ARTIGOS_GUIA.map((a) => a.slug).sort());
  });

  it("slugs são únicos e todas as categorias existem", () => {
    expect(new Set(ARTIGOS_GUIA.map((a) => a.slug)).size).toBe(ARTIGOS_GUIA.length);
    const categorias = CATEGORIAS_GUIA.map((c) => c.id);
    for (const artigo of ARTIGOS_GUIA) expect(categorias).toContain(artigo.categoria);
  });

  it.each(ARTIGOS_GUIA.map((a) => [a.slug]))("%s: links internos existem no site", (slug) => {
    const links = [...lerArtigo(slug).matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
    for (const href of links) expect(existe(href), href).toBe(true);
  });

  it.each(ARTIGOS_GUIA.map((a) => [a.slug]))("%s: termina com a seção de fontes, com links externos", (slug) => {
    const texto = lerArtigo(slug);
    const fontes = texto.slice(texto.lastIndexOf("## Fontes"));
    expect(texto).toContain("## Fontes");
    expect(fontes).toMatch(/\]\(https:\/\//);
  });

  it.each(ARTIGOS_GUIA.map((a) => [a.slug]))("%s: não usa tabelas (o Markdown do site não as renderiza)", (slug) => {
    expect(lerArtigo(slug)).not.toMatch(/^\|.*\|\s*$/m);
  });
});

describe("buscarArtigosGuia", () => {
  const slugs = (busca: string, tema: string | null = null) => buscarArtigosGuia(ARTIGOS_GUIA, busca, tema).map((a) => a.slug);

  it("sem busca e sem tema devolve todos", () => {
    expect(slugs("")).toHaveLength(ARTIGOS_GUIA.length);
  });

  it("ignora acentos, maiúsculas e hífens", () => {
    expect(normalizarBuscaGuia("  Extrema-Unção ")).toBe("extrema uncao");
    expect(slugs("EXTREMA-UNCAO")).toContain("uncao-dos-enfermos");
  });

  it("acha pelas palavras-chave, em qualquer ordem", () => {
    expect(slugs("padrinho documentos")).toContain("documentos-para-batismo");
    expect(slugs("casar")).toContain("casamento-na-igreja");
    expect(slugs("missa sétimo dia")).toEqual(["falecimento-e-exequias"]);
  });

  it("filtra pelo tema", () => {
    const batismo = slugs("", "Batismo");
    expect(batismo.sort()).toEqual(["batismo-em-emergencia", "documentos-para-batismo"]);
    expect(slugs("hospital", "Batismo")).toEqual(["batismo-em-emergencia"]);
  });

  it("devolve vazio quando nada corresponde", () => {
    expect(slugs("xyzabc")).toEqual([]);
  });
});

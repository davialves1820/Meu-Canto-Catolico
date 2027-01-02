import { describe, expect, it } from "vitest";
import novenasData from "../../data/novenas.json";
import oracoesData from "../../data/oracoes.json";
import { descricaoCapituloBiblia, descricaoOracao, tituloNovena } from "./seo";

const novenas = (novenasData as { novenas: { slug: string; titulo: string; santo: string }[] }).novenas;
const oracoes = (oracoesData as { oracoes: { slug: string; titulo: string; texto: string }[] }).oracoes;

function repetidos(valores: string[]): string[] {
  const vistos = new Set<string>();
  return valores.filter((v) => (vistos.has(v) ? true : (vistos.add(v), false)));
}

describe("tituloNovena", () => {
  it("acrescenta o qualificador entre parênteses quando o título não o traz", () => {
    expect(tituloNovena({ titulo: "Novena a Nossa Senhora Auxiliadora", santo: "Nossa Senhora Auxiliadora (Austrália)" })).toBe(
      "Novena a Nossa Senhora Auxiliadora (Austrália)"
    );
  });

  it("não repete o que o título já diz nem mexe nos demais", () => {
    expect(tituloNovena({ titulo: "Novena de Natal (Austrália)", santo: "Natal (Austrália)" })).toBe("Novena de Natal (Austrália)");
    expect(tituloNovena({ titulo: "Novena a Santo Antônio", santo: "Santo Antônio" })).toBe("Novena a Santo Antônio");
  });

  it("todas as novenas do site têm título único", () => {
    expect(repetidos(novenas.map(tituloNovena))).toEqual([]);
  });
});

describe("descricaoOracao", () => {
  it("começa pelo nome e cabe no limite", () => {
    const d = descricaoOracao("Pai Nosso", "Pai nosso, que estais nos céus, ".repeat(10));
    expect(d.startsWith("Pai Nosso: ")).toBe(true);
    expect(d.length).toBeLessThanOrEqual(156);
  });

  it("todas as orações do site têm descrição única", () => {
    expect(repetidos(oracoes.map((o) => descricaoOracao(o.titulo, o.texto)))).toEqual([]);
  });
});

describe("descricaoCapituloBiblia", () => {
  it("usa o começo do texto, sem asteriscos de nota", () => {
    const d = descricaoCapituloBiblia("São João", 1, ["No princípio era o Verbo.*", "Ele estava junto de Deus."]);
    expect(d).toBe("São João 1: No princípio era o Verbo. Ele estava junto de Deus.");
  });

  it("corta em palavra inteira quando o texto é longo", () => {
    const d = descricaoCapituloBiblia("Gênesis", 1, ["palavra ".repeat(60)]);
    expect(d.length).toBeLessThanOrEqual(156);
    expect(d.endsWith("…")).toBe(true);
  });

  it("sem versículos, cai numa frase genérica", () => {
    expect(descricaoCapituloBiblia("Judas", 1, [])).toContain("Judas");
  });
});

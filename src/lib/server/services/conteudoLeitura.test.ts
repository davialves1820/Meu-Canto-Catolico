import { describe, expect, it, vi } from "vitest";
import { catalogoBiblia, proximoPonto, resolverLeitura, totalCapitulosBiblia } from "./conteudoLeitura";

// A primeira chamada lê e interpreta a Bíblia inteira (vários MB): com outros testes em paralelo, passa de 5 s.
vi.setConfig({ testTimeout: 30_000 });

describe("conteúdo de leitura (dados reais)", () => {
  it("conhece a Bíblia toda: 73 livros e 1.334 capítulos", async () => {
    const catalogo = await catalogoBiblia();
    expect(catalogo).toHaveLength(73);
    expect(await totalCapitulosBiblia(null)).toBe(1334);
    expect(await totalCapitulosBiblia("sao-joao")).toBe(21);
    expect(await totalCapitulosBiblia("livro-que-nao-existe")).toBeNull();
  });

  it("dá o nome e o grupo de um capítulo da Bíblia, e recusa os que não existem", async () => {
    expect(await resolverLeitura("biblia", "biblia:sao-joao:3")).toEqual({ nome: "São João 3", grupo: "sao-joao" });
    expect(await resolverLeitura("biblia", "biblia:sao-joao:22")).toBeNull();
    expect(await resolverLeitura("biblia", "biblia:xyz:1")).toBeNull();
    expect(await resolverLeitura("biblia", "oracao:joao:1")).toBeNull();
  });

  it("valida liturgia, Catecismo e santos", async () => {
    expect((await resolverLeitura("liturgia", "liturgia:2026-12-26"))?.nome).toBe("Liturgia Diária — 26/12/2026");
    expect(await resolverLeitura("liturgia", "liturgia:2026-02-30")).toBeNull();
    expect(await resolverLeitura("catecismo", "catecismo:nao-existe")).toBeNull();
    expect(await resolverLeitura("santo", "santo:nao_existe_mesmo")).toBeNull();
    expect((await resolverLeitura("santo", "santo:achilles_puchala"))?.nome).toBeTruthy();
  });

  it("aponta o capítulo seguinte da Bíblia, passando de livro quando preciso", async () => {
    expect(await proximoPonto("biblia", "biblia:sao-joao:3")).toMatchObject({
      href: "/biblia/S%C3%A3o%20Jo%C3%A3o/4",
      titulo: "São João 4",
      detalhe: "Depois de São João 3",
    });
    const depoisDoUltimo = await proximoPonto("biblia", "biblia:sao-joao:21");
    expect(depoisDoUltimo?.titulo).toBe("Atos dos Apóstolos 1");
    expect(await proximoPonto("biblia", "biblia:apocalipse:22")).toBeNull();
  });
});

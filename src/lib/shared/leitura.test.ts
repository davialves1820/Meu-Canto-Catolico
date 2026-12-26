import { describe, expect, it } from "vitest";
import biblia from "../../data/bibliaAveMaria.json";
import catecismo from "../../data/catecismo.json";
import { PADRAO_REFERENCIA } from "./historico";
import {
  calcularProgressoLeitura,
  descreverMetaLeitura,
  lerReferenciaBiblia,
  proximoCapituloBiblia,
  proximoSlug,
  referenciaBiblia,
  referenciaCatecismo,
  slugLivro,
  validarMetaLeitura,
  type DadosMetaLeitura,
  type LivroCatalogo,
} from "./leitura";

const meta = (extra: Partial<DadosMetaLeitura> = {}): DadosMetaLeitura => ({
  tipo: "biblia",
  livro: null,
  quantidade: 3,
  frequencia: "diaria",
  inicio: "2026-12-01",
  fim: null,
  ...extra,
});

const ler = (referencia: string, dia: string, grupo: string | null = null, tipo = "biblia") => ({
  tipo,
  referencia,
  grupo,
  dia,
});

describe("identificação dos livros", () => {
  const livros = [...biblia.antigoTestamento, ...biblia.novoTestamento];

  it("gera slugs únicos e válidos para todos os livros da Bíblia", () => {
    const slugs = livros.map((l) => slugLivro(l.nome));
    expect(new Set(slugs).size).toBe(livros.length);
    for (const l of livros) {
      for (const c of l.capitulos) {
        expect(referenciaBiblia(slugLivro(l.nome), c.capitulo)).toMatch(PADRAO_REFERENCIA);
      }
    }
  });

  it("normaliza acentos e espaços", () => {
    expect(slugLivro("1 Reis")).toBe("1-reis");
    expect(slugLivro("Cântico dos Cânticos")).toBe("cantico-dos-canticos");
  });

  it("lê de volta a referência de um capítulo", () => {
    expect(lerReferenciaBiblia("biblia:joao:3")).toEqual({ livro: "joao", capitulo: 3 });
    expect(lerReferenciaBiblia("catecismo:fe")).toBeNull();
  });

  it("os capítulos do Catecismo cabem no formato de referência", () => {
    const normalizar = (t: string) =>
      t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    for (const parte of catecismo.partes) {
      for (const cap of parte.capitulos) {
        expect(referenciaCatecismo(normalizar(cap.titulo))).toMatch(PADRAO_REFERENCIA);
      }
    }
  });
});

describe("continuar lendo", () => {
  const catalogo: LivroCatalogo[] = [
    { slug: "mateus", nome: "Mateus", capitulos: [1, 2, 3] },
    { slug: "marcos", nome: "Marcos", capitulos: [1, 2] },
  ];

  it("segue para o próximo capítulo do livro", () => {
    expect(proximoCapituloBiblia(catalogo, "mateus", 1)).toMatchObject({ capitulo: 2 });
  });

  it("passa para o primeiro capítulo do livro seguinte", () => {
    const p = proximoCapituloBiblia(catalogo, "mateus", 3);
    expect(p?.livro.slug).toBe("marcos");
    expect(p?.capitulo).toBe(1);
  });

  it("não há próximo depois do último capítulo da Bíblia ou de um livro desconhecido", () => {
    expect(proximoCapituloBiblia(catalogo, "marcos", 2)).toBeNull();
    expect(proximoCapituloBiblia(catalogo, "x", 1)).toBeNull();
  });

  it("acha o item seguinte numa lista de slugs", () => {
    expect(proximoSlug(["a", "b", "c"], "b")).toBe("c");
    expect(proximoSlug(["a", "b", "c"], "c")).toBeNull();
    expect(proximoSlug(["a"], "z")).toBeNull();
  });
});

describe("validarMetaLeitura", () => {
  it("aceita metas corretas", () => {
    expect(validarMetaLeitura(meta())).toBeNull();
    expect(validarMetaLeitura(meta({ livro: "joao", quantidade: 21, frequencia: "prazo", fim: "2027-01-31" }))).toBeNull();
  });

  it("recusa quantidade zero ou negativa", () => {
    expect(validarMetaLeitura(meta({ quantidade: 0 }))).toMatch(/pelo menos 1/);
    expect(validarMetaLeitura(meta({ quantidade: -1 }))).toMatch(/pelo menos 1/);
  });

  it("recusa prazo no passado só quando 'hoje' é informado", () => {
    const passado = meta({ frequencia: "prazo", fim: "2026-12-10", quantidade: 5 });
    expect(validarMetaLeitura(passado)).toBeNull();
    expect(validarMetaLeitura(passado, "2026-12-23")).toMatch(/passado/);
  });

  it("prazo exige data final e só vale para a Bíblia", () => {
    expect(validarMetaLeitura(meta({ frequencia: "prazo", fim: null }))).toMatch(/até quando/);
    expect(validarMetaLeitura(meta({ tipo: "catecismo", frequencia: "prazo", fim: "2027-01-01" }))).toMatch(/só para a Bíblia/);
  });

  it("livro específico é só da Bíblia; data final não pode ser anterior à inicial", () => {
    expect(validarMetaLeitura(meta({ tipo: "catecismo", livro: "joao" }))).toMatch(/Só a Bíblia/);
    expect(validarMetaLeitura(meta({ inicio: "2026-12-10", fim: "2026-12-09" }))).toMatch(/anterior/);
  });
});

describe("calcularProgressoLeitura", () => {
  it("meta diária conta capítulos distintos de hoje", () => {
    const registros = [ler("biblia:joao:1", "2026-12-23"), ler("biblia:joao:2", "2026-12-23"), ler("biblia:joao:3", "2026-12-22")];
    expect(calcularProgressoLeitura(meta(), registros, "2026-12-23")).toMatchObject({ feito: 2, alvo: 3, percentual: 67 });
  });

  it("reler o mesmo capítulo no mesmo dia não conta duas vezes", () => {
    const registros = [ler("biblia:joao:1", "2026-12-23"), ler("biblia:joao:1", "2026-12-23")];
    expect(calcularProgressoLeitura(meta(), registros, "2026-12-23").feito).toBe(1);
  });

  it("meta de concluir um livro: reler não soma e só conta o livro escolhido", () => {
    const m = meta({ livro: "joao", frequencia: "prazo", quantidade: 21, inicio: "2026-12-01", fim: "2027-01-31" });
    const registros = [
      ler("biblia:joao:1", "2026-12-05", "joao"),
      ler("biblia:joao:1", "2026-12-20", "joao"), // releitura
      ler("biblia:joao:2", "2026-12-21", "joao"),
      ler("biblia:mateus:1", "2026-12-21", "mateus"),
    ];
    const p = calcularProgressoLeitura(m, registros, "2026-12-23");
    expect(p).toMatchObject({ feito: 2, alvo: 21, concluida: false });
    expect(p.periodo).toEqual({ de: "2026-12-01", ate: "2027-01-31" });
  });

  it("excluir o registro recalcula", () => {
    const m = meta({ quantidade: 1 });
    const com = [ler("biblia:joao:1", "2026-12-23")];
    expect(calcularProgressoLeitura(m, com, "2026-12-23").concluida).toBe(true);
    expect(calcularProgressoLeitura(m, [], "2026-12-23").concluida).toBe(false);
  });

  it("diária reinicia no dia seguinte; semanal soma de domingo a sábado", () => {
    const registros = [ler("biblia:joao:1", "2026-12-23"), ler("biblia:joao:2", "2026-12-21")];
    expect(calcularProgressoLeitura(meta(), registros, "2026-12-24").feito).toBe(0);
    expect(calcularProgressoLeitura(meta({ frequencia: "semanal", quantidade: 5 }), registros, "2026-12-24").feito).toBe(2);
  });

  it("separa por tipo de conteúdo", () => {
    const registros = [ler("catecismo:o-credo", "2026-12-23", null, "catecismo")];
    expect(calcularProgressoLeitura(meta({ tipo: "catecismo", quantidade: 1 }), registros, "2026-12-23").concluida).toBe(true);
    expect(calcularProgressoLeitura(meta(), registros, "2026-12-23").feito).toBe(0);
  });

  it("meta com prazo vencido fica encerrada, mantendo o que foi lido", () => {
    const m = meta({ frequencia: "prazo", quantidade: 2, inicio: "2026-12-01", fim: "2026-12-10" });
    const p = calcularProgressoLeitura(m, [ler("biblia:joao:1", "2026-12-05")], "2026-12-23");
    expect(p).toMatchObject({ situacao: "encerrada", feito: 1 });
  });
});

describe("descreverMetaLeitura", () => {
  it("descreve metas por dia, por semana e com prazo", () => {
    expect(descreverMetaLeitura({ tipo: "biblia", quantidade: 3, frequencia: "diaria", fim: null })).toBe("3 capítulos da Bíblia por dia");
    expect(descreverMetaLeitura({ tipo: "biblia", quantidade: 1, frequencia: "semanal", fim: null }, "João")).toBe("1 capítulo de João por semana");
    expect(descreverMetaLeitura({ tipo: "biblia", quantidade: 21, frequencia: "prazo", fim: "2027-01-31" }, "João")).toBe("Ler João até 31/01/2027");
  });
});

import { describe, expect, it } from "vitest";
import {
  PLANOS,
  alternarLidoNoEstado,
  capitulosDoPlano,
  conjuntoParaLidos,
  criarEstadoPersonalizado,
  definicaoDoEstado,
  diasParaRitmo,
  marcarVariosNoEstado,
  posicoesLidasNoHistorico,
  diaDoPlano,
  estadoPlanoValido,
  faixaDoDia,
  lidosParaConjunto,
  mesclarEstados,
  normalizarEstado,
  resumirPlano,
  type LivroDoPlano,
} from "./planoLeitura";

const livros: LivroDoPlano[] = [
  { slug: "genesis", nome: "Gênesis", capitulos: [1, 2, 3, 4], nt: false },
  { slug: "mateus", nome: "Mateus", capitulos: [1, 2, 3], nt: true },
  { slug: "marcos", nome: "Marcos", capitulos: [1, 2], nt: true },
  { slug: "lucas", nome: "Lucas", capitulos: [1, 2], nt: true },
  { slug: "joao", nome: "João", capitulos: [1, 2, 3], nt: true },
  { slug: "atos", nome: "Atos", capitulos: [1, 2, 3], nt: true },
];

const plano = (slug: string) => PLANOS.find((p) => p.slug === slug)!;

describe("capitulosDoPlano", () => {
  it("o plano da Bíblia inclui tudo; o do NT, só o NT; o dos Evangelhos, os quatro primeiros livros do NT", () => {
    expect(capitulosDoPlano(plano("biblia-em-um-ano"), livros)).toHaveLength(4 + 3 + 2 + 2 + 3 + 3);
    expect(capitulosDoPlano(plano("novo-testamento-90-dias"), livros).some((c) => c.livro === "genesis")).toBe(false);
    const ev = capitulosDoPlano(plano("evangelhos-30-dias"), livros);
    expect(new Set(ev.map((c) => c.livro))).toEqual(new Set(["mateus", "marcos", "lucas", "joao"]));
  });
});

describe("faixaDoDia", () => {
  it("reparte todos os capítulos, sem sobrar nem repetir", () => {
    const total = 1334;
    const dias = 365;
    let proximo = 0;
    for (let d = 1; d <= dias; d++) {
      const [de, ate] = faixaDoDia(total, dias, d);
      expect(de).toBe(proximo);
      expect(ate - de).toBeGreaterThanOrEqual(3);
      expect(ate - de).toBeLessThanOrEqual(4);
      proximo = ate;
    }
    expect(proximo).toBe(total);
  });

  it("fora do plano não há leitura", () => {
    expect(faixaDoDia(10, 5, 0)).toEqual([0, 0]);
    expect(faixaDoDia(10, 5, 6)).toEqual([0, 0]);
  });
});

describe("diaDoPlano", () => {
  it("conta a partir de 1 e devolve 0 antes do início", () => {
    expect(diaDoPlano("2027-01-01", "2027-01-01")).toBe(1);
    expect(diaDoPlano("2027-01-01", "2027-01-10")).toBe(10);
    expect(diaDoPlano("2027-01-05", "2027-01-01")).toBe(0);
  });
});

describe("lidos compactos", () => {
  it("vai e volta, juntando sequências", () => {
    const c = new Set([0, 1, 2, 3, 7, 9, 10]);
    expect(conjuntoParaLidos(c)).toBe("0-3,7,9-10");
    expect([...lidosParaConjunto("0-3,7,9-10")].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 7, 9, 10]);
  });

  it("texto malformado vira vazio", () => {
    expect(lidosParaConjunto("abc").size).toBe(0);
    expect(lidosParaConjunto("").size).toBe(0);
  });

  it("o pior caso (capítulos alternados da Bíblia) cabe no limite do progresso", () => {
    const alternados = new Set(Array.from({ length: 667 }, (_, i) => i * 2));
    expect(conjuntoParaLidos(alternados).length).toBeLessThan(4_000);
  });
});

describe("estado", () => {
  it("normaliza só estados válidos", () => {
    expect(normalizarEstado({ plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "0-2" })).toEqual({
      plano: "evangelhos-30-dias",
      inicio: "2027-01-01",
      lidos: "0-2",
    });
    expect(normalizarEstado({ plano: "inexistente", inicio: "2027-01-01", lidos: "" })).toBeNull();
    expect(normalizarEstado({ plano: "evangelhos-30-dias", inicio: "ontem", lidos: "" })).toBeNull();
    expect(normalizarEstado(null)).toBeNull();
    expect(normalizarEstado({ plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "<x>" })?.lidos).toBe("");
  });

  it("o servidor recusa lixo", () => {
    expect(estadoPlanoValido({ plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "0-5" })).toBe(true);
    expect(estadoPlanoValido({ plano: "x".repeat(50), inicio: "2027-01-01", lidos: "" })).toBe(false);
    expect(estadoPlanoValido({ plano: "a", inicio: "2027-01-01", lidos: "1;2" })).toBe(false);
    expect(estadoPlanoValido([])).toBe(false);
  });

  it("alterna um capítulo lido", () => {
    const base = { plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "" };
    const marcado = alternarLidoNoEstado(base, 4);
    expect(marcado.lidos).toBe("4");
    expect(alternarLidoNoEstado(marcado, 4).lidos).toBe("");
  });

  it("mescla leituras do mesmo plano e fica com o mais recente se forem planos diferentes", () => {
    const a = { plano: "evangelhos-30-dias", inicio: "2027-01-03", lidos: "0-1" };
    const b = { plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "2" };
    expect(mesclarEstados(a, true, b)).toEqual({ plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "0-2" });
    const outro = { plano: "biblia-em-um-ano", inicio: "2027-02-01", lidos: "" };
    expect(mesclarEstados(a, false, outro)).toBe(outro);
  });
});

describe("resumirPlano", () => {
  const p = plano("evangelhos-30-dias");
  const caps = capitulosDoPlano(p, livros); // 3+2+2+3 = 10 capítulos em 30 dias
  const estado = { plano: p.slug, inicio: "2027-01-01", lidos: "" };

  it("antes do início não há leitura", () => {
    const r = resumirPlano(p, caps, estado, "2026-12-30");
    expect(r.naoComecou).toBe(true);
    expect(r.hoje).toEqual([]);
  });

  it("no primeiro dia mostra a leitura de hoje e nada atrasado", () => {
    const r = resumirPlano(p, caps, estado, "2027-01-01");
    expect(r.dia).toBe(1);
    expect(r.atrasados).toBe(0);
  });

  it("conta os atrasados e os lidos", () => {
    const r = resumirPlano(p, caps, { ...estado, lidos: "0" }, "2027-01-20");
    expect(r.lidos).toBe(1);
    expect(r.atrasados).toBeGreaterThan(0);
    expect(r.pendentes.every((i) => !i.lido)).toBe(true);
    expect(r.hoje.every((i) => i.referencia.startsWith("biblia:"))).toBe(true);
  });

  it("conclui quando tudo foi lido e avisa quando o prazo passou", () => {
    const todos = conjuntoParaLidos(new Set(caps.map((_, i) => i)));
    expect(resumirPlano(p, caps, { ...estado, lidos: todos }, "2027-01-05").concluido).toBe(true);
    const tarde = resumirPlano(p, caps, estado, "2027-03-01");
    expect(tarde.passouDoPrazo).toBe(true);
    expect(tarde.dia).toBe(30);
  });
});

describe("plano personalizado", () => {
  const dados = { nome: "Salmos e Evangelhos", livros: ["mateus", "joao"], dias: 10 };

  it("cria o estado e monta a definição com os livros escolhidos", () => {
    const estado = criarEstadoPersonalizado(dados, "2027-01-01")!;
    expect(estado.plano).toBe("personalizado");
    const def = definicaoDoEstado(estado)!;
    expect(def.dias).toBe(10);
    const caps = capitulosDoPlano(def, livros);
    expect(new Set(caps.map((c) => c.livro))).toEqual(new Set(["mateus", "joao"]));
    expect(caps).toHaveLength(6);
  });

  it("recusa nome vazio, sem livros e prazos fora do limite", () => {
    expect(criarEstadoPersonalizado({ ...dados, nome: "  " }, "2027-01-01")).toBeNull();
    expect(criarEstadoPersonalizado({ ...dados, livros: [] }, "2027-01-01")).toBeNull();
    expect(criarEstadoPersonalizado({ ...dados, dias: 0 }, "2027-01-01")).toBeNull();
    expect(criarEstadoPersonalizado({ ...dados, dias: 5_000 }, "2027-01-01")).toBeNull();
    expect(criarEstadoPersonalizado({ ...dados, livros: ["<x>"] }, "2027-01-01")).toBeNull();
  });

  it("o servidor aceita o personalizado completo e recusa campos soltos nos planos prontos", () => {
    const estado = criarEstadoPersonalizado(dados, "2027-01-01")!;
    expect(estadoPlanoValido(estado)).toBe(true);
    expect(estadoPlanoValido({ plano: "personalizado", inicio: "2027-01-01", lidos: "" })).toBe(false);
    expect(estadoPlanoValido({ plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "", livros: ["x"] })).toBe(false);
  });

  it("planos personalizados diferentes não se misturam ao mesclar", () => {
    const a = criarEstadoPersonalizado(dados, "2027-01-01")!;
    const b = criarEstadoPersonalizado({ ...dados, dias: 20 }, "2027-01-01")!;
    expect(mesclarEstados(a, true, b)).toBe(a);
    expect(mesclarEstados(a, false, b)).toBe(b);
  });

  it("calcula os dias a partir do ritmo", () => {
    expect(diasParaRitmo(100, 3)).toBe(34);
    expect(diasParaRitmo(1, 50)).toBe(1);
  });
});

describe("leituras feitas fora da tela do plano", () => {
  const caps = capitulosDoPlano(plano("evangelhos-30-dias"), livros);
  const base = { plano: "evangelhos-30-dias", inicio: "2027-01-01", lidos: "" };

  it("acha no histórico os capítulos do plano", () => {
    const refs = new Set(["biblia:mateus:2", "biblia:joao:1", "biblia:genesis:1"]);
    const posicoes = posicoesLidasNoHistorico(caps, refs);
    expect(posicoes.map((p) => `${caps[p].livro}:${caps[p].capitulo}`)).toEqual(["mateus:2", "joao:1"]);
  });

  it("marcar vários une ao que já estava e não muda nada se não há novidade", () => {
    const comUm = { ...base, lidos: "0" };
    expect(marcarVariosNoEstado(comUm, [0, 2, 3]).lidos).toBe("0,2-3");
    expect(marcarVariosNoEstado(comUm, [0])).toBe(comUm);
  });
});

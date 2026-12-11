import { describe, expect, it } from "vitest";
import { interpretarProgresso, type EntradaArmazenada, type NovenaBasica } from "./continuarLeitura";
import { TOTAL_PASSOS_ROSARIO } from "../rosario/sequencia";

const novenas: NovenaBasica[] = [
  { slug: "santo-antonio", titulo: "Novena a Santo Antônio", totalDias: 9 },
  { slug: "sao-jose", titulo: "Novena a São José", totalDias: 9 },
];

const vazia: EntradaArmazenada = { biblia: null, catecismo: null, devocoes: [] };

const registro = <T>(dados: T, atualizadoEm: number) => JSON.stringify({ dados, atualizadoEm });

describe("interpretarProgresso", () => {
  it("não mostra nada sem progresso salvo", () => {
    expect(interpretarProgresso(vazia, novenas, null, true)).toEqual([]);
  });

  it("monta os atalhos da Bíblia e do Catecismo, do mais recente ao mais antigo", () => {
    const atalhos = interpretarProgresso(
      {
        ...vazia,
        biblia: JSON.stringify({ nomeLivro: "Gênesis", capitulo: 3, dataHora: 100 }),
        catecismo: JSON.stringify({ slug: "o-credo", titulo: "O Credo", dataHora: 200 }),
      },
      novenas,
      null,
      true
    );
    expect(atalhos.map((a) => a.tipo)).toEqual(["catecismo", "biblia"]);
    expect(atalhos[1].href).toBe("/biblia/G%C3%AAnesis/3");
  });

  it("ignora dados corrompidos", () => {
    expect(interpretarProgresso({ ...vazia, biblia: "{", catecismo: "[]" }, novenas, null, true)).toEqual([]);
  });

  it("mostra um terço em andamento, mas não um que já terminou", () => {
    const emAndamento = registro({ misterioSlug: "gozosos", passoIndex: 10, concluidos: [], atualizadoEm: 5 }, 5);
    const terminado = registro(
      { misterioSlug: "gozosos", passoIndex: TOTAL_PASSOS_ROSARIO - 1, concluidos: [], atualizadoEm: 5 },
      5
    );
    const a = interpretarProgresso({ ...vazia, devocoes: [["rosario-progresso", emAndamento]] }, novenas, null, true);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ tipo: "rosario", titulo: "Mistérios Gozosos", detalhe: `Conta 11 de ${TOTAL_PASSOS_ROSARIO}` });

    const b = interpretarProgresso({ ...vazia, devocoes: [["rosario-progresso", terminado]] }, novenas, null, true);
    expect(b).toEqual([]);
  });

  it("escolhe a novena mais recente e ignora as concluídas ou sem dias rezados", () => {
    const atalhos = interpretarProgresso(
      {
        ...vazia,
        devocoes: [
          ["novena-progresso:santo-antonio:principal", registro([1, 2, 3], 10)],
          ["novena-progresso:sao-jose:principal", registro([1, 2], 50)],
        ],
      },
      novenas,
      null,
      true
    );
    expect(atalhos).toHaveLength(1);
    expect(atalhos[0]).toMatchObject({ href: "/novenas/sao-jose", detalhe: "2 de 9 dias rezados" });

    const concluida = interpretarProgresso(
      { ...vazia, devocoes: [["novena-progresso:sao-jose:principal", registro([1, 2, 3, 4, 5, 6, 7, 8, 9], 50)]] },
      novenas,
      null,
      true
    );
    expect(concluida).toEqual([]);
  });

  it("lê o formato antigo (lista solta de dias)", () => {
    const atalhos = interpretarProgresso(
      { ...vazia, devocoes: [["novena-progresso:sao-jose:principal", JSON.stringify([1, 2, 3])]] },
      novenas,
      null,
      true
    );
    expect(atalhos[0]).toMatchObject({ tipo: "novena", detalhe: "3 de 9 dias rezados" });
  });

  it("separa o progresso por conta: não mostra o de outra pessoa do mesmo aparelho", () => {
    const entrada: EntradaArmazenada = {
      ...vazia,
      devocoes: [
        ["novena-progresso:sao-jose:principal@ana", registro([1, 2], 10)],
        ["novena-progresso:santo-antonio:principal@beto", registro([1, 2, 3], 20)],
        ["novena-progresso:santo-antonio:principal", registro([1], 5)],
      ],
    };
    expect(interpretarProgresso(entrada, novenas, "ana", true)[0].href).toBe("/novenas/sao-jose");
    expect(interpretarProgresso(entrada, novenas, "beto", true)[0].href).toBe("/novenas/santo-antonio");
    // sem login, só vale o progresso anônimo
    expect(interpretarProgresso(entrada, novenas, null, true)[0].detalhe).toBe("1 de 9 dias rezados");
  });

  it("não mostra devoções ligadas à conta enquanto a sessão não carregou", () => {
    const entrada: EntradaArmazenada = {
      ...vazia,
      biblia: JSON.stringify({ nomeLivro: "Mateus", capitulo: 1, dataHora: 1 }),
      devocoes: [["novena-progresso:sao-jose:principal", registro([1, 2], 10)]],
    };
    const atalhos = interpretarProgresso(entrada, novenas, null, false);
    expect(atalhos.map((a) => a.tipo)).toEqual(["biblia"]);
  });
});

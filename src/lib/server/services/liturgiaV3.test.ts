import { describe, expect, it } from "vitest";
import { adaptarLiturgiaV3, type RespostaLiturgiaV3 } from "./liturgiaV3";

const leitura = (ordem: number, tipo: string, rotulo: string, opcoes: object[]) => ({
  ordem,
  tipo,
  rotulo,
  opcoes,
});

const base: RespostaLiturgiaV3 = {
  data: "27/12/2026",
  celebracoes: [
    {
      liturgia: "Sagrada Família",
      cor: "Branco",
      principal: true,
      oracoes: { coleta: "Coleta", oferendas: "Oferendas", comunhao: "Comunhão" },
      antifonas: { entrada: "Entrada", comunhao: "Antífona" },
      leituras: [
        leitura(1, "leitura", "Primeira Leitura", [{ referencia: "Eclo 3", titulo: "L1", texto: "t1" }]),
        leitura(2, "salmo", "Salmo", [{ referencia: "Sl 127", refrao: "Feliz", texto: "ts" }]),
        leitura(3, "leitura", "Segunda Leitura", [{ referencia: "Cl 3", titulo: "L2", texto: "t2" }]),
        leitura(4, "evangelho", "Evangelho", [
          { referencia: "Lc 2 longo", titulo: "Ev", texto: "longo" },
          { referencia: "Lc 2 breve", titulo: "Ev", texto: "breve" },
        ]),
      ],
    },
  ],
} as RespostaLiturgiaV3;

describe("adaptarLiturgiaV3", () => {
  it("converte para o formato LiturgiaDiaria, com segunda leitura e primeira opção do Evangelho", () => {
    const r = adaptarLiturgiaV3(base)!;
    expect(r.data).toBe("27/12/2026");
    expect(r.liturgia).toBe("Sagrada Família");
    expect(r.dia).toBe("Coleta");
    expect(r.primeiraLeitura.referencia).toBe("Eclo 3");
    expect(r.segundaLeitura?.referencia).toBe("Cl 3");
    expect(r.salmo.refrao).toBe("Feliz");
    expect(r.evangelho.texto).toBe("longo");
    expect(r.antifonas.entrada).toBe("Entrada");
  });

  it("omite a segunda leitura em dias sem ela", () => {
    const sem = structuredClone(base);
    sem.celebracoes![0].leituras = sem.celebracoes![0].leituras!.filter((l) => l.ordem !== 3);
    expect(adaptarLiturgiaV3(sem)!.segundaLeitura).toBeUndefined();
  });

  it("retorna null quando faltam leituras essenciais", () => {
    expect(adaptarLiturgiaV3({ data: "x", celebracoes: [] })).toBeNull();
  });
});

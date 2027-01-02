import { describe, expect, it } from "vitest";
import { MAXIMO_CONCLUIDOS, concluidosValidos, normalizarConcluidos, registrarConclusao } from "./planosConcluidos";

const plano = (inicio: string, concluidoEm: string, extra = {}) => ({
  plano: "evangelhos-30-dias",
  nome: "Os quatro Evangelhos em 30 dias",
  inicio,
  concluidoEm,
  capitulos: 89,
  ...extra,
});

describe("normalizarConcluidos", () => {
  it("mantém só entradas válidas, sem repetir, das mais recentes para as mais antigas", () => {
    const lista = normalizarConcluidos([
      plano("2027-01-01", "2027-01-20"),
      plano("2027-03-01", "2027-03-25"),
      plano("2027-01-01", "2027-01-20"),
      { plano: "x" },
      null,
    ]);
    expect(lista.map((p) => p.concluidoEm)).toEqual(["2027-03-25", "2027-01-20"]);
  });

  it("recusa datas, nomes e capítulos inválidos", () => {
    expect(normalizarConcluidos([plano("ontem", "2027-01-20")])).toEqual([]);
    expect(normalizarConcluidos([plano("2027-01-01", "2027-01-20", { nome: " " })])).toEqual([]);
    expect(normalizarConcluidos([plano("2027-01-01", "2027-01-20", { capitulos: 0 })])).toEqual([]);
  });

  it("guarda no máximo 30", () => {
    const muitos = Array.from({ length: MAXIMO_CONCLUIDOS + 5 }, (_, i) =>
      plano(`2027-01-${String((i % 28) + 1).padStart(2, "0")}`, `2028-${String((i % 12) + 1).padStart(2, "0")}-15`, {
        plano: `plano-${i}`,
      })
    );
    expect(normalizarConcluidos(muitos)).toHaveLength(MAXIMO_CONCLUIDOS);
  });
});

describe("registrarConclusao", () => {
  it("acrescenta a nova no topo", () => {
    const lista = registrarConclusao([plano("2027-01-01", "2027-01-20")], plano("2027-03-01", "2027-03-25"));
    expect(lista).toHaveLength(2);
    expect(lista[0].concluidoEm).toBe("2027-03-25");
  });

  it("não duplica o mesmo plano já registrado (devolve a mesma lista)", () => {
    const lista = [plano("2027-01-01", "2027-01-20")];
    expect(registrarConclusao(lista, plano("2027-01-01", "2027-02-01"))).toBe(lista);
  });
});

describe("concluidosValidos (servidor)", () => {
  it("aceita uma lista boa e recusa lixo", () => {
    expect(concluidosValidos([plano("2027-01-01", "2027-01-20")])).toBe(true);
    expect(concluidosValidos([])).toBe(true);
    expect(concluidosValidos([{ plano: "x" }])).toBe(false);
    expect(concluidosValidos("texto")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import type { GrupoMisterio } from "../../types/rosario";
import { agruparPorSecao, gerarSequenciaRosario, TOTAL_PASSOS_ROSARIO } from "./sequencia";

const grupo: GrupoMisterio = {
  slug: "gozosos",
  nome: "Mistérios Gozosos",
  dias: [],
  cor: "#D4AF37",
  bgCor: "#FFF9E6",
  emoji: "",
  descricao: "",
  misterios: [1, 2, 3, 4, 5].map((numero) => ({ numero, nome: `Mistério ${numero}`, meditacao: "", fruto: "" })),
};

describe("gerarSequenciaRosario", () => {
  const sequencia = gerarSequenciaRosario(grupo);

  it("tem o total de passos esperado", () => {
    expect(sequencia).toHaveLength(TOTAL_PASSOS_ROSARIO);
  });

  it("numera os passos em ordem, começando e terminando no sinal da cruz", () => {
    expect(sequencia.map((p) => p.ordem)).toEqual(sequencia.map((_, i) => i));
    expect(sequencia[0].tipo).toBe("cruz");
    expect(sequencia.at(-1)?.tipo).toBe("cruz");
  });

  it("reza dez Ave-Marias em cada dezena", () => {
    for (let dezena = 0; dezena < 5; dezena++) {
      const aves = sequencia.filter((p) => p.grupoIndex === dezena && p.tipo === "ave-maria");
      expect(aves).toHaveLength(10);
    }
  });
});

describe("agruparPorSecao", () => {
  it("separa introdução, cinco dezenas e orações finais", () => {
    const secoes = agruparPorSecao(gerarSequenciaRosario(grupo), grupo);
    expect(secoes).toHaveLength(7);
    expect(secoes[0].titulo).toBe("Orações Iniciais");
    expect(secoes.at(-1)?.titulo).toBe("Orações Finais");
  });
});

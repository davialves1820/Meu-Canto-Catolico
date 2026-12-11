import { describe, expect, it } from "vitest";
import { tempoLiturgicoDoDia } from "./tempoDeHoje";

describe("tempoLiturgicoDoDia", () => {
  it("Advento: roxo, com a semana", () => {
    expect(tempoLiturgicoDoDia("2026-12-11")).toMatchObject({ tempo: "advento", cor: "roxo", semana: "2ª semana" });
  });

  it("Natal não numera semanas", () => {
    expect(tempoLiturgicoDoDia("2026-12-25")).toMatchObject({ tempo: "natal", cor: "branco", semana: null });
  });

  it("Tempo Comum: verde, com a semana do ano", () => {
    expect(tempoLiturgicoDoDia("2027-06-15")).toMatchObject({ nome: "Tempo Comum", cor: "verde", semana: "11ª semana" });
  });

  it("Quaresma: Semana Santa", () => {
    expect(tempoLiturgicoDoDia("2027-03-25")).toMatchObject({ tempo: "quaresma", semana: "Semana Santa" });
  });
});

import { describe, expect, it } from "vitest";
import novenasData from "../../data/novenas.json";
import type { Novena, NovenaCalendario } from "@/types/novena";
import { lembretesDaPessoa, novenasQueComecamAmanha } from "./lembreteNovena";
import { periodoNovena } from "./novenas";

const resumo = (n: Novena): NovenaCalendario => ({
  slug: n.slug,
  santo: n.santo,
  festa: n.festa,
  inicio: n.inicio,
  pula_domingos: n.pula_domingos,
  totalDias: n.versoes[0].dias.length,
});

const novenas = (novenasData as { novenas: Novena[] }).novenas.map(resumo);

describe("novenasQueComecamAmanha", () => {
  it("acha a novena cujo primeiro dia é amanhã e nenhuma no dia anterior ao anterior", () => {
    const alvo = novenas.find((n) => n.festa)!;
    const periodo = periodoNovena(alvo, 2027)!;
    const vespera = new Date(`${periodo.inicio}T00:00:00Z`);
    vespera.setUTCDate(vespera.getUTCDate() - 1);
    const hoje = vespera.toISOString().slice(0, 10);

    const achadas = novenasQueComecamAmanha(novenas, hoje).map((n) => n.slug);
    expect(achadas).toContain(alvo.slug);

    const antes = new Date(vespera);
    antes.setUTCDate(antes.getUTCDate() - 1);
    expect(novenasQueComecamAmanha(novenas, antes.toISOString().slice(0, 10)).map((n) => n.slug)).not.toContain(alvo.slug);
  });
});

describe("lembretesDaPessoa", () => {
  const comecam = [
    { slug: "a", inicio: "2027-05-01" },
    { slug: "b", inicio: "2027-05-01" },
  ];

  it("só as favoritas", () => {
    expect(lembretesDaPessoa(comecam, ["b"], new Set()).map((n) => n.slug)).toEqual(["b"]);
  });

  it("pula as já avisadas", () => {
    expect(lembretesDaPessoa(comecam, ["a", "b"], new Set(["a|2027-05-01"])).map((n) => n.slug)).toEqual(["b"]);
  });

  it("sem favoritas, nada", () => {
    expect(lembretesDaPessoa(comecam, [], new Set())).toEqual([]);
  });
});

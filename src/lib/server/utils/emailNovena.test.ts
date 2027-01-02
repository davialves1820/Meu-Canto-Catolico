import { describe, expect, it } from "vitest";
import { montarEmailLembreteNovena } from "./emailNovena";

describe("montarEmailLembreteNovena", () => {
  it("assunto no singular com o título da novena", () => {
    const { assunto } = montarEmailLembreteNovena([{ titulo: "Novena de Natal", inicio: "2026-12-16", link: "https://x.com/n" }]);
    expect(assunto).toBe("Amanhã começa a Novena de Natal");
  });

  it("assunto no plural e uma linha por novena", () => {
    const { assunto, corpo } = montarEmailLembreteNovena([
      { titulo: "A", inicio: "2026-12-16", link: "https://x.com/a" },
      { titulo: "B", inicio: "2026-12-16", link: "https://x.com/b" },
    ]);
    expect(assunto).toContain("2 novenas");
    expect(corpo.match(/<li /g)).toHaveLength(2);
  });

  it("escapa marcação no título", () => {
    const { corpo } = montarEmailLembreteNovena([{ titulo: "<img src=x>", inicio: "2026-12-16", link: "https://x.com" }]);
    expect(corpo).not.toContain("<img");
    expect(corpo).toContain("&lt;img src=x&gt;");
  });
});

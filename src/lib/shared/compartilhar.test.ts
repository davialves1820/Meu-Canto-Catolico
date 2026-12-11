import { describe, expect, it } from "vitest";
import { resumirParaCompartilhar, urlParaCompartilhar } from "./compartilhar";

describe("resumirParaCompartilhar", () => {
  it("mantém textos curtos e normaliza espaços e quebras de linha", () => {
    expect(resumirParaCompartilhar("  Ave,\n\n Maria   cheia de graça ")).toBe("Ave, Maria cheia de graça");
  });

  it("corta em fim de palavra e acrescenta reticências", () => {
    const texto = "palavra ".repeat(60);
    const r = resumirParaCompartilhar(texto, 50);
    expect(r.endsWith("…")).toBe(true);
    expect(r.length).toBeLessThanOrEqual(51);
    expect(r.slice(0, -1).endsWith("palavra")).toBe(true);
  });

  it("não deixa pontuação solta antes das reticências", () => {
    expect(resumirParaCompartilhar("Bem-aventurados os pobres, porque deles é o reino dos céus.", 30)).toBe(
      "Bem-aventurados os pobres…"
    );
  });

  it("corta no limite quando não há espaço razoável", () => {
    expect(resumirParaCompartilhar("x".repeat(100), 10)).toBe(`${"x".repeat(10)}…`);
  });
});

describe("urlParaCompartilhar", () => {
  it("usa o caminho informado a partir da origem do site", () => {
    expect(urlParaCompartilhar("https://site.com", "https://site.com/a?b=1", "/liturgia")).toBe("https://site.com/liturgia");
  });

  it("usa a página atual quando não há caminho", () => {
    expect(urlParaCompartilhar("https://site.com", "https://site.com/oracoes/ave-maria")).toBe(
      "https://site.com/oracoes/ave-maria"
    );
  });
});

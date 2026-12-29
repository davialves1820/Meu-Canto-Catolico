import { describe, expect, it } from "vitest";
import type { LiturgiaDiaria } from "@/types/liturgia";
import { escaparHtml, gerarToken, montarEmailLiturgia, normalizarEmail, tokenValido } from "./emailLiturgia";

const SEGREDO = "segredo-de-teste";
const ID = "0b2c6a1e-5f0e-4f5f-8d0e-3c6a2d7f9b11";

describe("normalizarEmail", () => {
  it("tira espaços e põe em minúsculas", () => {
    expect(normalizarEmail("  Maria@Exemplo.COM ")).toBe("maria@exemplo.com");
  });

  it.each(["", "sem-arroba", "a@b", "a b@c.com", 42, null, undefined])("recusa %j", (valor) => {
    expect(normalizarEmail(valor)).toBeNull();
  });

  it("recusa e-mail maior que 254 caracteres", () => {
    expect(normalizarEmail(`${"a".repeat(250)}@x.com`)).toBeNull();
  });
});

describe("tokens", () => {
  it("aceita o token gerado para o mesmo id e ação", () => {
    expect(tokenValido(ID, "confirmar", gerarToken(ID, "confirmar", SEGREDO), SEGREDO)).toBe(true);
  });

  it("o token de confirmar não serve para cancelar", () => {
    expect(tokenValido(ID, "cancelar", gerarToken(ID, "confirmar", SEGREDO), SEGREDO)).toBe(false);
  });

  it("recusa outro id, outro segredo, lixo e tipos errados", () => {
    const token = gerarToken(ID, "cancelar", SEGREDO);
    expect(tokenValido("outro-id", "cancelar", token, SEGREDO)).toBe(false);
    expect(tokenValido(ID, "cancelar", token, "outro-segredo")).toBe(false);
    expect(tokenValido(ID, "cancelar", "abc", SEGREDO)).toBe(false);
    expect(tokenValido(ID, "cancelar", undefined, SEGREDO)).toBe(false);
  });
});

describe("escaparHtml", () => {
  it("neutraliza marcação", () => {
    expect(escaparHtml(`<script>alert("x")</script> & 'y'`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;"
    );
  });
});

describe("montarEmailLiturgia", () => {
  const liturgia = {
    data: "25/12/2026",
    liturgia: "Natal do Senhor",
    cor: "Branco",
    dia: "",
    oferendas: "",
    comunhao: "",
    primeiraLeitura: { referencia: "Is 52,7-10", titulo: "", texto: "Como são belos <b>os pés</b>\nsegunda linha" },
    salmo: { referencia: "Sl 97", refrao: "Os confins da terra viram", texto: "Cantai ao Senhor" },
    evangelho: { referencia: "Jo 1,1-18", titulo: "", texto: "No princípio era o Verbo" },
    antifonas: { entrada: "", comunhao: "" },
  } as LiturgiaDiaria;

  it("inclui as leituras, o salmo e o evangelho, com o texto escapado", () => {
    const { assunto, corpo } = montarEmailLiturgia(liturgia, "https://exemplo.com/liturgia");
    expect(assunto).toContain("Natal do Senhor");
    expect(corpo).toContain("Primeira leitura");
    expect(corpo).toContain("Evangelho");
    expect(corpo).toContain("&lt;b&gt;os pés&lt;/b&gt;");
    expect(corpo).not.toContain("<b>os pés</b>");
    expect(corpo).not.toContain("Segunda leitura");
  });
});

import { describe, expect, it } from "vitest";
import {
  MAXIMO_FAVORITOS,
  alternarFavorito,
  configFavoritos,
  normalizarFavoritos,
} from "./favoritos";
import { resolverProgresso } from "./progressoLocal";

describe("alternarFavorito", () => {
  it("adiciona ao fim e remove quando já favoritado", () => {
    expect(alternarFavorito(["ave-maria"], "pai-nosso")).toEqual(["ave-maria", "pai-nosso"]);
    expect(alternarFavorito(["ave-maria", "pai-nosso"], "ave-maria")).toEqual(["pai-nosso"]);
  });

  it("não ultrapassa o máximo, descartando os mais antigos", () => {
    const cheia = Array.from({ length: MAXIMO_FAVORITOS }, (_, i) => `oracao-${i}`);
    const nova = alternarFavorito(cheia, "nova");
    expect(nova).toHaveLength(MAXIMO_FAVORITOS);
    expect(nova.at(-1)).toBe("nova");
    expect(nova).not.toContain("oracao-0");
  });
});

describe("normalizarFavoritos", () => {
  it("descarta o que não é slug e remove repetidos", () => {
    expect(normalizarFavoritos(["a", "a", "B c", 3, null, "ave-maria"])).toEqual(["a", "ave-maria"]);
  });

  it("aceita só listas", () => {
    expect(normalizarFavoritos({ 0: "a" })).toEqual([]);
    expect(normalizarFavoritos(undefined)).toEqual([]);
  });
});

describe("configFavoritos", () => {
  const config = configFavoritos("oracoes");

  it("usa uma chave por tipo", () => {
    expect(config.chave).toBe("favoritos:oracoes");
    expect(configFavoritos("santos").chave).toBe("favoritos:santos");
  });

  it("une os favoritos feitos sem login aos da conta ao entrar", () => {
    const { final, enviar } = resolverProgresso(
      {
        proprio: null,
        anonimo: { dados: ["ave-maria"], atualizadoEm: 10, anonimo: true },
        remoto: { dados: ["pai-nosso"], atualizadoEm: 5 },
      },
      config.mesclar,
      100
    );
    expect(final?.dados).toEqual(["pai-nosso", "ave-maria"]);
    expect(enviar).toBe(true);
  });
});

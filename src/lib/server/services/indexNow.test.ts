import { describe, expect, it } from "vitest";
import { chaveValida, montarPedidoIndexNow } from "./indexNow";

describe("chaveValida", () => {
  it("aceita de 8 a 128 letras, números e hífen", () => {
    expect(chaveValida("a1b2c3d4e5f6")).toBe(true);
    expect(chaveValida("curta")).toBe(false);
    expect(chaveValida("tem espaço 12345")).toBe(false);
    expect(chaveValida(undefined)).toBe(false);
  });
});

describe("montarPedidoIndexNow", () => {
  it("usa o domínio do site, a chave e o endereço do arquivo da chave", () => {
    const p = montarPedidoIndexNow("a1b2c3d4e5f6", ["/liturgia"]);
    expect(p.host).toBe("www.meucantocatolico.com.br");
    expect(p.key).toBe("a1b2c3d4e5f6");
    expect(p.keyLocation).toBe("https://www.meucantocatolico.com.br/indexnow-key.txt");
    expect(p.urlList).toEqual(["https://www.meucantocatolico.com.br/liturgia"]);
  });

  it("descarta repetidos e o que não é caminho do próprio site", () => {
    const p = montarPedidoIndexNow("a1b2c3d4e5f6", ["/a", "/a", "https://outro.com/x", "sem-barra", "/com espaço", "/"]);
    expect(p.urlList).toEqual(["https://www.meucantocatolico.com.br/a", "https://www.meucantocatolico.com.br/"]);
  });
});

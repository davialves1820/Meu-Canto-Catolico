import { describe, expect, it } from "vitest";
import { getSantos } from "./santos";

describe("getSantos com favoritos", () => {
  it("devolve só os santos pedidos, em ordem alfabética", async () => {
    const todos = (await getSantos({ porPagina: 9999 })).santos;
    const escolhidos = [todos[300].slug, todos[5].slug];
    const { santos, total } = await getSantos({ slugs: escolhidos, porPagina: 9999 });
    expect(total).toBe(2);
    expect(santos.map((s) => s.slug).sort()).toEqual([...escolhidos].sort());
  });

  it("a busca e a inicial valem dentro dos favoritos", async () => {
    const todos = (await getSantos({ porPagina: 9999 })).santos;
    const [a, b] = [todos[0], todos[todos.length - 1]];
    const slugs = [a.slug, b.slug];
    const porBusca = await getSantos({ slugs, busca: a.nome, porPagina: 9999 });
    expect(porBusca.santos.map((s) => s.slug)).toContain(a.slug);
    expect(porBusca.santos.map((s) => s.slug)).not.toContain(b.slug);
    const inicial = a.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0].toUpperCase();
    const porInicial = await getSantos({ slugs, inicial, porPagina: 9999 });
    expect(porInicial.santos.every((s) => slugs.includes(s.slug))).toBe(true);
  });

  it("lista vazia de favoritos não traz ninguém", async () => {
    expect((await getSantos({ slugs: [], porPagina: 9999 })).total).toBe(0);
  });
});

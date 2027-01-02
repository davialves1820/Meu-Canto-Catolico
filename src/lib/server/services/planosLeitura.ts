import { cache } from "react";
import { getDadosBiblia } from "./biblia";
import { slugLivro } from "@/lib/shared/leitura";
import type { LivroDoPlano } from "@/lib/shared/planoLeitura";

/** Livros da Bíblia na ordem canônica, já marcados como Antigo ou Novo Testamento. */
export const livrosParaPlanos = cache(async (): Promise<LivroDoPlano[]> => {
  const dados = await getDadosBiblia();
  const paraLivro = (nt: boolean) => (livro: { nome: string; capitulos: { capitulo: number }[] }): LivroDoPlano => ({
    slug: slugLivro(livro.nome),
    nome: livro.nome,
    capitulos: livro.capitulos.map((c) => c.capitulo),
    nt,
  });
  return [...dados.antigoTestamento.map(paraLivro(false)), ...dados.novoTestamento.map(paraLivro(true))];
});

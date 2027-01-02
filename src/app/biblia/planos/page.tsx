import type { Metadata } from "next";
import { VoltarParaPerfil } from "@/components/shared/VoltarParaPerfil";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { pageMetadata } from "@/lib/shared/pageMetadata";
import { livrosParaPlanos } from "@/lib/server/services/planosLeitura";
import PlanosLeitura from "@/components/biblia/planos/PlanosLeitura";

export const metadata: Metadata = pageMetadata({
  title: "Planos de leitura da Bíblia",
  description: "Leia a Bíblia em um ano, o Novo Testamento em 90 dias ou os quatro Evangelhos em 30 dias, com a leitura de cada dia e o seu progresso.",
  path: "/biblia/planos",
  keywords: ["plano de leitura da bíblia", "bíblia em um ano", "plano de leitura católico"],
});

export default async function PlanosPage() {
  const livros = await livrosParaPlanos();

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 lg:py-16">
      <Breadcrumb items={[{ label: "Bíblia", href: "/biblia" }, { label: "Planos de leitura" }]} className="mb-8" />
      <VoltarParaPerfil apenasLogado className="mb-4" />
      <h1 className="font-headline-xl text-primary mb-4">Planos de leitura</h1>
      <p className="mb-10 text-on-surface-variant">
        Escolha um plano e leia um pouco a cada dia. Seu progresso fica salvo neste aparelho e, se você entrar na
        conta, em qualquer outro.
      </p>
      <PlanosLeitura livros={livros} />
    </div>
  );
}

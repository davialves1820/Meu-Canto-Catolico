import { Metadata } from "next";
import GuiaView from "@/components/guia/GuiaView";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { pageMetadata } from "@/lib/shared/pageMetadata";

export const metadata: Metadata = pageMetadata({
  title: "Guia de Sacramentos e Situações Práticas",
  description:
    "Respostas práticas reunidas em um só lugar: requisitos e documentos para os sacramentos e o que fazer nas situações do dia a dia da fé, com as referências do Direito Canônico e do Catecismo.",
  path: "/guia",
  keywords: ["guia católico", "sacramentos", "documentos", "como casar na igreja", "documentos para batismo", "indulgência"],
});

export default function GuiaPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-surface-container-low py-16 md:py-24">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, var(--color-primary) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Breadcrumb items={[{ label: "Guia Prático" }]} className="mb-6 justify-center" />
          <p className="font-label-sm mb-2 text-secondary">Sacramentos e situações práticas</p>
          <h1 className="font-headline-xl text-primary mb-6">Guia Prático</h1>
          <p className="font-body-lg text-on-surface-variant max-w-xl mx-auto leading-relaxed">
            O que a Igreja pede, os documentos necessários e o que fazer em cada situação, explicados passo a passo e
            com as referências do Código de Direito Canônico e do Catecismo.
          </p>
        </div>
      </section>

      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24">
        <GuiaView />
      </div>
    </div>
  );
}

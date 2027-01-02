import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/auth";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { VoltarParaPerfil } from "@/components/shared/VoltarParaPerfil";
import { pageMetadata } from "@/lib/shared/pageMetadata";
import MetasAbas from "@/components/metas/MetasAbas";
import { catalogoBiblia } from "@/lib/server/services/conteudoLeitura";

export const metadata: Metadata = pageMetadata({
  title: "Minhas metas",
  description: "Metas de oração e de leitura e o seu progresso.",
  path: "/metas",
  noIndex: true,
});

export default async function MetasPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar?callbackUrl=/metas");

  const livros = (await catalogoBiblia()).map(({ slug, nome, capitulos }) => ({ slug, nome, total: capitulos.length }));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 py-12 md:py-20 px-5 md:px-16">
        <Breadcrumb items={[{ label: "Meu Perfil", href: "/conta" }, { label: "Minhas metas" }]} className="max-w-[900px] mx-auto mb-8" />
        <div className="max-w-[900px] mx-auto">
          <VoltarParaPerfil className="mb-4" />
          <h1 className="font-headline-xl text-primary mb-2">Minhas metas</h1>
          <p className="font-body-lg text-on-surface-variant mb-10">
            O progresso é atualizado a partir do seu histórico de oração e de leitura.
          </p>
          <MetasAbas livros={livros} />
        </div>
      </div>
    </div>
  );
}

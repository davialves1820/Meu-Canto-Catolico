import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/auth";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { VoltarParaPerfil } from "@/components/shared/VoltarParaPerfil";
import { pageMetadata } from "@/lib/shared/pageMetadata";
import PlanosConcluidosLista from "@/components/biblia/planos/PlanosConcluidosLista";
import LeiturasView from "@/components/leituras/LeiturasView";

export const metadata: Metadata = pageMetadata({
  title: "Minhas leituras",
  description: "O que você leu na Bíblia e no Catecismo.",
  path: "/leituras",
  noIndex: true,
});

export default async function LeiturasPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar?callbackUrl=/leituras");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 py-12 md:py-20 px-5 md:px-16">
        <Breadcrumb items={[{ label: "Meu Perfil", href: "/conta" }, { label: "Minhas leituras" }]} className="max-w-[900px] mx-auto mb-8" />
        <div className="max-w-[900px] mx-auto">
          <VoltarParaPerfil className="mb-4" />
          <h1 className="font-headline-xl text-primary mb-2">Minhas leituras</h1>
          <p className="font-body-lg text-on-surface-variant mb-10">O que você marcou como lido.</p>
          <PlanosConcluidosLista className="mb-10" />
          <LeiturasView />
        </div>
      </div>
    </div>
  );
}

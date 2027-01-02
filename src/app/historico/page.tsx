import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/auth";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { VoltarParaPerfil } from "@/components/shared/VoltarParaPerfil";
import { pageMetadata } from "@/lib/shared/pageMetadata";
import HistoricoView from "@/components/historico/HistoricoView";

export const metadata: Metadata = pageMetadata({
  title: "Meu histórico",
  description: "As orações que você rezou, por data.",
  path: "/historico",
  noIndex: true,
});

export default async function HistoricoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar?callbackUrl=/historico");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 py-12 md:py-20 px-5 md:px-16">
        <Breadcrumb items={[{ label: "Meu Perfil", href: "/conta" }, { label: "Meu histórico" }]} className="max-w-[900px] mx-auto mb-8" />
        <div className="max-w-[900px] mx-auto">
          <VoltarParaPerfil className="mb-4" />
          <h1 className="font-headline-xl text-primary mb-2">Meu histórico</h1>
          <p className="font-body-lg text-on-surface-variant mb-10">As orações que você marcou como rezadas.</p>
          <HistoricoView />
        </div>
      </div>
    </div>
  );
}

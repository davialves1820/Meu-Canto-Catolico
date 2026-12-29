import type { Metadata } from "next";
import Link from "next/link";
import { confirmarAssinatura } from "@/lib/server/services/assinaturaLiturgia";
import { tokenValido } from "@/lib/server/utils/emailLiturgia";
import { PADRAO_UUID } from "@/lib/server/utils/apiUsuario";

export const metadata: Metadata = { title: "Confirmar liturgia por e-mail", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ id?: string; t?: string }> };

export default async function ConfirmarLiturgiaEmail({ searchParams }: Props) {
  const { id = "", t } = await searchParams;
  const valido = PADRAO_UUID.test(id) && tokenValido(id, "confirmar", t);
  // Confirmar é idempotente e inofensivo: uma pré-visualização do link no e-mail só adianta o que a pessoa pediria.
  const confirmada = valido && (await confirmarAssinatura(id));

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="mb-4 font-heading text-3xl text-foreground">
        {confirmada ? "E-mail confirmado" : "Link inválido ou expirado"}
      </h1>
      <p className="mb-8 text-muted-foreground">
        {confirmada
          ? "Pronto! A partir de amanhã você recebe a liturgia do dia por e-mail. Para parar, use o link de cancelar no rodapé de qualquer mensagem."
          : "Não foi possível confirmar. Peça um novo e-mail de confirmação na página da liturgia."}
      </p>
      <Link href="/liturgia" className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground">
        Ir para a liturgia
      </Link>
    </div>
  );
}

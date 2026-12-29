import type { Metadata } from "next";
import Link from "next/link";
import { tokenValido } from "@/lib/server/utils/emailLiturgia";
import { PADRAO_UUID } from "@/lib/server/utils/apiUsuario";
import { BotaoCancelarLiturgiaEmail } from "@/components/liturgia/BotaoCancelarLiturgiaEmail";

export const metadata: Metadata = { title: "Cancelar liturgia por e-mail", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ id?: string; t?: string }> };

export default async function CancelarLiturgiaEmail({ searchParams }: Props) {
  const { id = "", t } = await searchParams;
  const valido = PADRAO_UUID.test(id) && tokenValido(id, "cancelar", t);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      {valido ? (
        <>
          <h1 className="mb-4 font-heading text-3xl text-foreground">Cancelar a liturgia por e-mail</h1>
          <p className="mb-8 text-muted-foreground">
            Você deixa de receber a liturgia do dia e seu e-mail é apagado dos nossos registros.
          </p>
          <BotaoCancelarLiturgiaEmail id={id} token={t as string} />
        </>
      ) : (
        <>
          <h1 className="mb-4 font-heading text-3xl text-foreground">Link inválido</h1>
          <p className="mb-8 text-muted-foreground">Use o link de cancelar de um dos e-mails que você recebeu.</p>
          <Link href="/liturgia" className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground">
            Ir para a liturgia
          </Link>
        </>
      )}
    </div>
  );
}

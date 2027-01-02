import type { Metadata } from "next";
import Link from "next/link";
import { tokenValido } from "@/lib/server/utils/emailLiturgia";
import { PADRAO_UUID } from "@/lib/server/utils/apiUsuario";
import { BotaoCancelarLiturgiaEmail } from "@/components/liturgia/BotaoCancelarLiturgiaEmail";

export const metadata: Metadata = { title: "Desativar lembretes de novena", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ id?: string; t?: string }> };

export default async function CancelarLembretesNovena({ searchParams }: Props) {
  const { id = "", t } = await searchParams;
  const valido = PADRAO_UUID.test(id) && tokenValido(id, "lembrete-novena", t);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      {valido ? (
        <>
          <h1 className="mb-4 font-heading text-3xl text-foreground">Desativar lembretes de novena</h1>
          <p className="mb-8 text-muted-foreground">
            Você deixa de receber o aviso de que uma novena favorita vai começar. Dá para ativar de novo na sua conta.
          </p>
          <BotaoCancelarLiturgiaEmail
            id={id}
            token={t as string}
            endpoint="/api/lembretes-novena/cancelar"
            rotulo="Desativar lembretes"
            mensagemFinal="Lembretes desativados. Você não receberá mais esse aviso."
          />
        </>
      ) : (
        <>
          <h1 className="mb-4 font-heading text-3xl text-foreground">Link inválido</h1>
          <p className="mb-8 text-muted-foreground">Use o link de um dos e-mails de lembrete que você recebeu.</p>
          <Link href="/conta" className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground">
            Ir para a minha conta
          </Link>
        </>
      )}
    </div>
  );
}

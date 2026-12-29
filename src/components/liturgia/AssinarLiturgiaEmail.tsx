"use client";

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { useSession } from "next-auth/react";

type Estado = "parado" | "enviando" | "enviado" | "erro";

/** Pede o e-mail para mandar a liturgia todo dia. Só começa a enviar depois que a pessoa confirma pelo link. */
export function AssinarLiturgiaEmail() {
  const { data: sessao } = useSession();
  const [digitado, setDigitado] = useState<string | null>(null);
  const [estado, setEstado] = useState<Estado>("parado");
  const [mensagem, setMensagem] = useState("");

  // Quem está logado já tem o e-mail sugerido, mas pode trocar.
  const email = digitado ?? sessao?.user?.email ?? "";

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEstado("enviando");
    try {
      const resposta = await fetch("/api/liturgia-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const dados = (await resposta.json().catch(() => ({}))) as { message?: string; error?: string };
      if (resposta.ok) {
        setMensagem(dados.message ?? "Enviamos um e-mail para confirmar.");
        setEstado("enviado");
      } else {
        setMensagem(dados.error ?? "Não foi possível enviar o pedido.");
        setEstado("erro");
      }
    } catch {
      setMensagem("Sem conexão. Tente novamente.");
      setEstado("erro");
    }
  };

  return (
    <section aria-labelledby="titulo-liturgia-email" className="mx-auto my-10 max-w-xl px-4">
      <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
        <h2 id="titulo-liturgia-email" className="mb-1 flex items-center gap-2 font-heading text-xl text-foreground">
          <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
          Receba a liturgia por e-mail
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          As leituras, o salmo e o Evangelho do dia na sua caixa de entrada, toda manhã. Cancele quando quiser.
        </p>

        {estado === "enviado" ? (
          <p role="status" className="text-sm text-foreground">{mensagem}</p>
        ) : (
          <form onSubmit={enviar} className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="email-liturgia" className="sr-only">E-mail</label>
            <input
              id="email-liturgia"
              type="email"
              required
              autoComplete="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(ev) => setDigitado(ev.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-outline-variant bg-background px-4 py-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            />
            <button
              type="submit"
              disabled={estado === "enviando"}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {estado === "enviando" ? "Enviando…" : "Assinar"}
            </button>
          </form>
        )}
        {estado === "erro" && <p role="alert" className="mt-2 text-sm text-destructive">{mensagem}</p>}
      </div>
    </section>
  );
}

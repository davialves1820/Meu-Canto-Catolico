"use client";

import { useState } from "react";
import Link from "next/link";

type Estado = "parado" | "enviando" | "cancelada" | "erro";

interface Props {
  id: string;
  token: string;
  /** Rota POST que cancela; por padrão a da liturgia por e-mail. */
  endpoint?: string;
  rotulo?: string;
  mensagemFinal?: string;
}

export function BotaoCancelarLiturgiaEmail({
  id,
  token,
  endpoint = "/api/liturgia-email/cancelar",
  rotulo = "Cancelar assinatura",
  mensagemFinal = "Assinatura cancelada. Você não receberá mais a liturgia por e-mail.",
}: Props) {
  const [estado, setEstado] = useState<Estado>("parado");

  const cancelar = async () => {
    setEstado("enviando");
    try {
      const params = new URLSearchParams({ id, t: token });
      const resposta = await fetch(`${endpoint}?${params}`, { method: "POST" });
      setEstado(resposta.ok ? "cancelada" : "erro");
    } catch {
      setEstado("erro");
    }
  };

  if (estado === "cancelada") {
    return (
      <p role="status" className="text-foreground">
        {mensagemFinal}{" "}
        <Link href="/" className="text-primary underline">Voltar ao início</Link>
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={cancelar}
        disabled={estado === "enviando"}
        className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {estado === "enviando" ? "Cancelando…" : rotulo}
      </button>
      {estado === "erro" && (
        <p role="alert" className="text-sm text-destructive">Não foi possível cancelar agora. Tente novamente.</p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { toast } from "@/lib/client/toast";

/** Liga ou desliga o e-mail de "amanhã começa a novena que você favoritou". Desligado por padrão. */
export default function LembretesNovena({ className = "" }: { className?: string }) {
  const [ativo, setAtivo] = useState<boolean | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    fetch("/api/conta/lembretes-novena", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { ativo?: boolean } | null) => {
        if (!cancelado) setAtivo(d?.ativo ?? false);
      })
      .catch(() => {
        if (!cancelado) setAtivo(false);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  const alternar = async () => {
    if (ativo === null || salvando) return;
    const novo = !ativo;
    setSalvando(true);
    try {
      const r = await fetch("/api/conta/lembretes-novena", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ativo: novo }),
      });
      if (!r.ok) throw new Error();
      setAtivo(novo);
      toast(novo ? "Lembretes de novena ativados" : "Lembretes de novena desativados");
    } catch {
      toast.erro("Não foi possível salvar a preferência.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className={className}>
      <h2 className="font-headline-md text-primary mb-2 flex items-center gap-2">
        <BellRing size={22} aria-hidden="true" /> Lembretes por e-mail
      </h2>
      <p className="mb-5 text-sm text-on-surface-variant">
        Receba um e-mail um dia antes de começar uma novena que você favoritou.
      </p>
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          role="switch"
          checked={ativo ?? false}
          disabled={ativo === null || salvando}
          onChange={alternar}
          className="h-5 w-5 accent-primary"
        />
        <span className="text-sm text-on-surface">Avisar quando uma novena favorita estiver para começar</span>
      </label>
    </div>
  );
}

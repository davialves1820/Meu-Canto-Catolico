"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CalendarDays } from "lucide-react";
import { hojeEmBrasilia } from "@/lib/shared/novenas";
import { tempoLiturgicoDoDia } from "@/lib/shared/tempoDeHoje";
import type { CorLiturgica } from "@/lib/shared/anoLiturgico";

const COR_DO_PONTO: Record<CorLiturgica, string> = {
  branco: "#f1e8cf",
  verde: "#2f7d4f",
  roxo: "#6b3fa0",
  vermelho: "#a52a2a",
  rosa: "#d27a9c",
};

const NOME_DA_COR: Record<CorLiturgica, string> = {
  branco: "branco",
  verde: "verde",
  roxo: "roxo",
  vermelho: "vermelho",
  rosa: "rosa",
};

// A data vem do relógio do navegador (fuso de Brasília), então o rodapé, que é estático,
// nunca fica com o dia errado. Reavalia de hora em hora para virar à meia-noite.
function assinar(aoMudar: () => void) {
  const id = setInterval(aoMudar, 60 * 60 * 1000);
  return () => clearInterval(id);
}

/** Selo "Hoje: tempo litúrgico, semana e cor do dia", com link para o calendário. */
export default function RodapeTempoLiturgico() {
  const hoje = useSyncExternalStore(assinar, () => hojeEmBrasilia(), () => "");

  // Reserva a altura para o rodapé não "pular" quando o selo aparece após a hidratação.
  if (!hoje) return <div className="min-h-[4.25rem]" aria-hidden="true" />;

  const { nome, semana, cor } = tempoLiturgicoDoDia(hoje);

  return (
    <Link
      href="/calendario"
      className="group flex items-center gap-3 rounded-xl border border-primary/20 bg-card px-4 py-3 transition-colors hover:border-primary/50"
    >
      <span
        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
        style={{ backgroundColor: COR_DO_PONTO[cor] }}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-label-sm text-faint">Hoje na liturgia</span>
        <span className="block font-heading text-lg leading-tight text-foreground group-hover:text-primary">
          {nome}
          {semana && <span className="font-body-sm text-on-surface-variant"> · {semana}</span>}
        </span>
        <span className="sr-only">Cor litúrgica: {NOME_DA_COR[cor]}.</span>
      </span>
      <CalendarDays size={18} className="shrink-0 text-primary" aria-hidden="true" />
    </Link>
  );
}

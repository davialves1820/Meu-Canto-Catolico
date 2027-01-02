"use client";

import { CheckCircle2 } from "lucide-react";
import { usePlanosConcluidos } from "@/lib/client/hooks/biblia/usePlanosConcluidos";

const FORMATO = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatar = (iso: string) => FORMATO.format(new Date(`${iso}T00:00:00Z`));

/** Planos de leitura que a pessoa já terminou; some se não houver nenhum. */
export default function PlanosConcluidosLista({ titulo = "Planos concluídos", className = "" }: { titulo?: string; className?: string }) {
  const { concluidos, pronto } = usePlanosConcluidos();
  if (!pronto || concluidos.length === 0) return null;

  return (
    <section className={className} aria-labelledby="planos-concluidos">
      <h2 id="planos-concluidos" className="mb-3 font-headline-md text-primary">{titulo}</h2>
      <ul className="space-y-2">
        {concluidos.map((p) => (
          <li
            key={`${p.plano}|${p.inicio}`}
            className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-on-surface">{p.nome}</p>
              <p className="text-sm text-on-surface-variant">
                {p.capitulos} capítulos · de {formatar(p.inicio)} a {formatar(p.concluidoEm)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

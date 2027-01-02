"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Book, BookMarked, Cross, FlameKindling, type LucideIcon } from "lucide-react";
import {
  CHAVE_BIBLIA,
  CHAVE_CATECISMO,
  interpretarProgresso,
  type EntradaArmazenada,
  type NovenaBasica,
  type TipoAtalho,
} from "@/lib/client/continuarLeitura";

const ICONES: Record<TipoAtalho, LucideIcon> = {
  biblia: Book,
  catecismo: BookMarked,
  rosario: Cross,
  novena: FlameKindling,
};

// O snapshot é uma string (estável entre leituras iguais); o parse fica no useMemo.
function assinar(aoMudar: () => void) {
  window.addEventListener("storage", aoMudar);
  return () => window.removeEventListener("storage", aoMudar);
}

function lerArmazenamento(): string {
  const vazio: EntradaArmazenada = { biblia: null, catecismo: null, devocoes: [] };
  try {
    const entrada: EntradaArmazenada = {
      ...vazio,
      biblia: localStorage.getItem(CHAVE_BIBLIA),
      catecismo: localStorage.getItem(CHAVE_CATECISMO),
    };
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (chave && (chave.startsWith("novena-progresso:") || chave.startsWith("rosario-progresso"))) {
        entrada.devocoes.push([chave, localStorage.getItem(chave) ?? ""]);
      }
    }
    return JSON.stringify(entrada);
  } catch {
    return JSON.stringify(vazio);
  }
}

/** Atalhos para retomar a Bíblia, o Catecismo, um terço ou uma novena em andamento; some se não houver nenhum. */
export default function ContinuarLeitura({ novenas }: { novenas: NovenaBasica[] }) {
  const { data: sessao, status } = useSession();
  const dono = sessao?.user?.id ?? null;

  const lerAgora = useCallback(() => lerArmazenamento(), []);
  const bruto = useSyncExternalStore(assinar, lerAgora, () => "");

  const atalhos = useMemo(
    () => (bruto ? interpretarProgresso(JSON.parse(bruto) as EntradaArmazenada, novenas, dono, status !== "loading") : []),
    [bruto, novenas, dono, status]
  );

  if (atalhos.length === 0) return null;

  return (
    <section className="px-5 md:px-16 pt-4 pb-2" aria-labelledby="continuar-leitura">
      <h2 id="continuar-leitura" className="text-[12px] font-semibold text-primary uppercase tracking-[0.3em] mb-4">
        Continuar de onde parei
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
        {atalhos.map(({ tipo, href, rotulo, titulo, detalhe }) => {
          const Icone = ICONES[tipo];
          return (
            <Link
              key={`${tipo}:${href}`}
              href={href}
              className="group flex items-center gap-4 p-5 bg-card border border-primary/30 hover:border-primary transition-colors"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icone size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold uppercase tracking-widest text-faint">{rotulo}</span>
                <span className="block truncate font-heading text-xl text-foreground">{titulo}</span>
                {detalhe && <span className="block truncate font-body-sm text-on-surface-variant">{detalhe}</span>}
              </span>
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

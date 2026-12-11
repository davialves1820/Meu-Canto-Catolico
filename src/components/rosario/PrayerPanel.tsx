"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import type { PropsPrayerPanel } from "@/types/rosario";
import { tituloOracoesForaDasDezenas } from "@/lib/rosario/sequencia";
import { corDoTextoSobre } from "@/lib/rosario/cores";
import { ContasDaEtapa } from "./ContasDaEtapa";

/** Palco do terço: mistério e meditação, contas da etapa e o texto da oração atual. */
export function PrayerPanel({
  grupo,
  passo,
  oracao,
  tamanhoFonte,
  secao,
  passoIndex,
  concluidos,
  onSelecionarPasso,
}: PropsPrayerPanel) {
  const misterio = passo?.grupoIndex !== undefined ? grupo.misterios[passo.grupoIndex] : null;
  const titulo = misterio
    ? `${misterio.numero}º Mistério — ${misterio.nome}`
    : passo
      ? tituloOracoesForaDasDezenas(passo)
      : grupo.nome;

  return (
    <div className="rounded-2xl border border-primary/25 bg-card p-5 md:p-8 space-y-6">
      <header className="text-center">
        <p className="font-label-sm text-secondary">{grupo.nome}</p>
        <h2 className="mt-1 font-heading text-2xl md:text-3xl font-semibold text-primary">{titulo}</h2>
        {misterio ? (
          <p className="mt-1 font-body-sm italic text-on-surface-variant">Fruto: {misterio.fruto}</p>
        ) : (
          !passo && <p className="mt-2 font-body-md text-on-surface-variant">{grupo.descricao}</p>
        )}
      </header>

      {misterio && (
        <div
          className="flex gap-3 rounded-xl border p-4"
          style={{
            backgroundColor: `color-mix(in srgb, ${grupo.cor} 12%, transparent)`,
            borderColor: `color-mix(in srgb, ${grupo.cor} 35%, transparent)`,
          }}
        >
          <BookOpen size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <p className="font-body-sm leading-relaxed text-on-surface">{misterio.meditacao}</p>
        </div>
      )}

      <ContasDaEtapa
        secao={secao}
        passoIndex={passoIndex}
        concluidos={concluidos}
        corDestaque={grupo.cor}
        corTextoDestaque={corDoTextoSobre(grupo.cor)}
        onSelecionarPasso={onSelecionarPasso}
      />

      <div aria-live="polite" className="border-t border-border pt-6">
        {!passo || !oracao ? (
          <p className="text-center font-body-md text-on-surface-variant">
            Toque em <strong>Começar</strong> para iniciar o terço, ou escolha uma conta acima.
          </p>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={passo.ordem}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <p className="text-center font-label-sm text-secondary">Rezando agora</p>
              <h3 className="mt-1 mb-4 text-center font-heading text-xl font-semibold text-on-surface">
                {passo.rotulo}
              </h3>
              <p
                className="whitespace-pre-line font-reading leading-relaxed text-on-surface"
                style={{ fontSize: `${tamanhoFonte}px` }}
              >
                {oracao.texto}
              </p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

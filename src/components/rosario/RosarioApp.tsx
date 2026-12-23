"use client";

import { useEffect, useMemo, useState } from "react";
import BotaoMarcarRezado from "@/components/historico/BotaoMarcarRezado";
import { AnimatePresence, motion } from "framer-motion";
import { PartyPopper, Sparkles } from "lucide-react";
import misteriosData from "@/data/misterios.json";
import type { GrupoMisterio } from "@/types/rosario";
import { obterOracao, misterioDeHoje } from "@/config/rosario";
import { agruparPorSecao, gerarSequenciaRosario } from "@/lib/rosario/sequencia";
import { corDoTextoSobre } from "@/lib/rosario/cores";
import { useRosarioProgresso } from "@/lib/client/hooks/rosario/useRosarioProgresso";
import { useRosarioPreferencias } from "@/lib/client/hooks/rosario/useRosarioPreferencias";
import { PrayerPanel } from "./PrayerPanel";
import { MysterySelector } from "./MysterySelector";
import { ProgressBar } from "./ProgressBar";
import { EtapasTerco } from "./EtapasTerco";
import { Ferramentas } from "./Ferramentas";
import { Controls } from "./Controls";

const GRUPOS = misteriosData.grupos as GrupoMisterio[];

export function RosarioApp() {
  const slugDeHoje = useMemo(() => misterioDeHoje(), []);
  const preferencias = useRosarioPreferencias();
  const progresso = useRosarioProgresso(slugDeHoje);
  const [finalizado, setFinalizado] = useState(false);

  const grupoAtual = GRUPOS.find((g) => g.slug === progresso.misterioSlug) ?? GRUPOS[0];
  const sequencia = useMemo(() => gerarSequenciaRosario(grupoAtual), [grupoAtual]);
  const secoes = useMemo(() => agruparPorSecao(sequencia, grupoAtual), [sequencia, grupoAtual]);

  const total = sequencia.length;
  const iniciado = progresso.passoIndex >= 0;
  const passoAtual = iniciado ? sequencia[progresso.passoIndex] : null;
  const oracaoAtual = passoAtual ? obterOracao(passoAtual.tipo) : null;
  const ultimo = progresso.passoIndex === total - 1;
  // Sem passo iniciado, o palco mostra a primeira etapa (orações iniciais).
  const secaoAtual = secoes.find((s) => s.itens.some((i) => i.indice === progresso.passoIndex)) ?? secoes[0];

  const concluirTerco = () => setFinalizado(true);
  const reiniciar = () => {
    setFinalizado(false);
    progresso.reiniciar();
  };
  const selecionarMisterio = (slug: GrupoMisterio["slug"]) => {
    setFinalizado(false);
    progresso.selecionarMisterio(slug);
  };

  // Atalhos de teclado: setas para navegar entre as orações
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || finalizado) return;
      if (e.key === "ArrowRight") progresso.avancar(total);
      if (e.key === "ArrowLeft") progresso.voltar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [progresso, total, finalizado]);

  const nomeSalvo = GRUPOS.find((g) => g.slug === progresso.progressoSalvo?.misterioSlug)?.nome;

  return (
    <div className="min-h-screen bg-background">
      {!preferencias.modoFoco && (
        <section className="relative overflow-hidden bg-surface-container-low py-10 md:py-16">
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, var(--color-primary) 1px, transparent 0)`,
              backgroundSize: "40px 40px",
            }}
          />
          <div className="relative max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center">
            <p className="font-label-sm mb-2 text-secondary">Oração Interativa</p>
            <h1 className="font-headline-xl text-primary mb-4">Santo Rosário</h1>
            <p className="font-body-lg text-on-surface-variant max-w-xl mx-auto leading-relaxed">
              Reze o terço oração por oração, no seu ritmo. Hoje, tradicionalmente, rezam-se os{" "}
              <strong className="text-primary">
                {GRUPOS.find((g) => g.slug === slugDeHoje)?.nome ?? "mistérios"}
              </strong>
              .
            </p>
          </div>
        </section>
      )}

      {/* pb-28: espaço para a barra fixa de navegação no celular */}
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-6 md:py-10 pb-28 md:pb-12 space-y-6">
        {progresso.progressoSalvo && !iniciado && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-primary/25 bg-card px-5 py-3">
            <p className="font-body-sm text-on-surface">
              Você tinha uma oração em andamento nos <strong>{nomeSalvo}</strong>.
            </p>
            <button
              type="button"
              onClick={progresso.continuarDeOndeParou}
              className="shrink-0 rounded-lg bg-primary px-4 py-2 font-body-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Continuar de onde parei
            </button>
          </div>
        )}

        {!preferencias.modoFoco && (
          <MysterySelector
            grupos={GRUPOS}
            misterioSlug={progresso.misterioSlug}
            slugRecomendadoHoje={slugDeHoje}
            onSelecionar={selecionarMisterio}
          />
        )}

        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-[12rem] flex-1">
              <ProgressBar concluidosCount={progresso.concluidos.size} total={total} />
            </div>
            <Ferramentas
              modoFoco={preferencias.modoFoco}
              podeContinuar={!!progresso.progressoSalvo}
              iniciado={iniciado}
              tamanhoFonte={preferencias.tamanhoFonte}
              onAumentarFonte={preferencias.aumentarFonte}
              onDiminuirFonte={preferencias.diminuirFonte}
              onAlternarModoFoco={preferencias.alternarModoFoco}
              onReiniciar={reiniciar}
              onContinuar={progresso.continuarDeOndeParou}
            />
          </div>

          <EtapasTerco
            secoes={secoes}
            passoIndex={progresso.passoIndex}
            concluidos={progresso.concluidos}
            corDestaque={grupoAtual.cor}
            corTextoDestaque={corDoTextoSobre(grupoAtual.cor)}
            onSelecionarPasso={progresso.selecionarPasso}
          />
        </div>

        <div className="mx-auto max-w-3xl space-y-6">
          <PrayerPanel
            grupo={grupoAtual}
            passo={passoAtual}
            oracao={oracaoAtual}
            tamanhoFonte={preferencias.tamanhoFonte}
            secao={secaoAtual}
            passoIndex={progresso.passoIndex}
            concluidos={progresso.concluidos}
            onSelecionarPasso={progresso.selecionarPasso}
          />

          <Controls
            temAnterior={progresso.passoIndex > 0}
            ultimo={ultimo}
            iniciado={iniciado}
            onProxima={() => progresso.avancar(total)}
            onAnterior={progresso.voltar}
            onConcluir={concluirTerco}
          />

          <BotaoMarcarRezado
            tipo="rosario"
            referencia={`rosario:${grupoAtual.slug}`}
            nome={`Santo Rosário — ${grupoAtual.nome}`}
          />
        </div>
      </div>

      <AnimatePresence>
        {finalizado && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Terço concluído"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="max-w-sm w-full rounded-2xl border border-primary/25 bg-card p-8 text-center shadow-xl"
            >
              <PartyPopper className="mx-auto mb-3 text-primary" size={40} aria-hidden="true" />
              <h2 className="font-heading text-2xl font-semibold mb-2 text-primary">Terço concluído!</h2>
              <p className="font-body-sm mb-6 text-on-surface-variant">
                <Sparkles className="inline-block -mt-0.5 mr-1" size={14} aria-hidden="true" />
                Que Nossa Senhora interceda por você. Deus vos abençoe.
              </p>
              <BotaoMarcarRezado
                tipo="rosario"
                referencia={`rosario:${grupoAtual.slug}`}
                nome={`Santo Rosário — ${grupoAtual.nome}`}
                className="mb-4"
              />
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={reiniciar}
                  className="rounded-lg bg-primary px-4 py-2.5 font-body-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Rezar novamente
                </button>
                <button
                  type="button"
                  onClick={() => {
                    reiniciar();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-lg border border-border px-4 py-2.5 font-body-sm font-semibold text-on-surface hover:bg-pearl"
                >
                  Escolher outro mistério
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

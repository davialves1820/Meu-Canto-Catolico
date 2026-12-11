"use client";

import { History, Maximize2, Minimize2, Minus, Plus, RotateCcw } from "lucide-react";
import type { PropsFerramentas } from "@/types/rosario";
import { TAMANHO_FONTE_MAX, TAMANHO_FONTE_MIN } from "@/types/rosario";

function Botao({
  aoClicar,
  rotulo,
  desabilitado,
  ativo,
  children,
}: {
  aoClicar: () => void;
  rotulo: string;
  desabilitado?: boolean;
  ativo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      disabled={desabilitado}
      aria-label={rotulo}
      aria-pressed={ativo}
      title={rotulo}
      className={`inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border px-2.5 font-body-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-30 ${
        ativo ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-on-surface hover:bg-pearl"
      }`}
    >
      {children}
    </button>
  );
}

/** Ajustes de leitura (tamanho da letra, modo foco) e atalhos de reinício/retomada. */
export function Ferramentas({
  modoFoco,
  podeContinuar,
  iniciado,
  tamanhoFonte,
  onAumentarFonte,
  onDiminuirFonte,
  onAlternarModoFoco,
  onReiniciar,
  onContinuar,
}: PropsFerramentas) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2" role="toolbar" aria-label="Ferramentas do terço">
      <Botao aoClicar={onDiminuirFonte} rotulo="Diminuir letra" desabilitado={tamanhoFonte <= TAMANHO_FONTE_MIN}>
        <Minus size={14} aria-hidden="true" />
        <span aria-hidden="true" className="text-xs">A</span>
      </Botao>
      <Botao aoClicar={onAumentarFonte} rotulo="Aumentar letra" desabilitado={tamanhoFonte >= TAMANHO_FONTE_MAX}>
        <Plus size={14} aria-hidden="true" />
        <span aria-hidden="true" className="text-base leading-none">A</span>
      </Botao>
      <Botao aoClicar={onAlternarModoFoco} rotulo={modoFoco ? "Sair do modo foco" : "Modo foco"} ativo={modoFoco}>
        {modoFoco ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
        <span className="hidden sm:inline">{modoFoco ? "Sair do foco" : "Modo foco"}</span>
      </Botao>
      {podeContinuar && (
        <Botao aoClicar={onContinuar} rotulo="Continuar de onde parei">
          <History size={16} aria-hidden="true" />
        </Botao>
      )}
      <Botao aoClicar={onReiniciar} rotulo="Reiniciar terço" desabilitado={!iniciado}>
        <RotateCcw size={16} aria-hidden="true" />
      </Botao>
    </div>
  );
}

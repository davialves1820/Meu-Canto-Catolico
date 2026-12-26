"use client";

import { excluirRegistro, listarHistorico, salvarAnotacao } from "@/lib/client/historicoApi";
import { ROTULO_TIPO, TIPOS_ORACAO } from "@/lib/shared/historico";
import HistoricoLista, { type ConfigHistorico } from "./HistoricoLista";

const CONFIG: ConfigHistorico = {
  tipos: TIPOS_ORACAO,
  rotuloTipo: (t) => ROTULO_TIPO[t as keyof typeof ROTULO_TIPO] ?? t,
  listar: listarHistorico,
  salvarAnotacao,
  excluir: excluirRegistro,
  vazio: {
    titulo: "Nada por aqui ainda",
    semFiltro: "Quando você marcar uma oração, o Rosário, uma novena ou a liturgia como rezados, eles aparecem aqui.",
    link: { href: "/oracoes", rotulo: "Explorar orações" },
  },
};

/** "Meu histórico": orações marcadas como rezadas. */
export default function HistoricoView() {
  return <HistoricoLista config={CONFIG} />;
}

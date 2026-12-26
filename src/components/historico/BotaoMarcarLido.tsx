"use client";

import { BookCheck } from "lucide-react";
import { registrarLeitura } from "@/lib/client/leituraApi";
import type { TipoLeitura } from "@/lib/shared/leitura";
import BotaoRegistrarHistorico from "./BotaoRegistrarHistorico";

interface Props {
  tipo: TipoLeitura;
  /** Identifica o que foi lido (ex.: "biblia:joao:3"); o servidor confere e dá o nome. */
  referencia: string;
  /** Texto do botão; o padrão é "Marcar como lido". */
  rotulo?: string;
  className?: string;
}

/** "Marcar como lido": grava a leitura no histórico de leitura. Abrir a página não marca nada. */
export default function BotaoMarcarLido({ tipo, referencia, rotulo = "Marcar como lido", className }: Props) {
  return (
    <BotaoRegistrarHistorico
      key={referencia}
      registrar={() => registrarLeitura({ tipo, referencia })}
      rotulo={rotulo}
      rotuloFeito="Leitura registrada"
      icone={BookCheck}
      conviteLogin="Para guardar as suas leituras,"
      linkVer={{ href: "/leituras", rotulo: "Ver minhas leituras" }}
      className={className}
    />
  );
}

"use client";

import { HandHeart } from "lucide-react";
import { registrarOracao } from "@/lib/client/historicoApi";
import type { TipoOracao } from "@/lib/shared/historico";
import BotaoRegistrarHistorico from "./BotaoRegistrarHistorico";

interface Props {
  tipo: TipoOracao;
  /** Identifica o que foi rezado (ex.: "ave-maria"); repetir dentro de 1 minuto não duplica. */
  referencia: string;
  /** Como aparece no histórico (ex.: "Ave Maria"). */
  nome: string;
  className?: string;
}

/** "Marcar como rezado": grava a oração no histórico de oração. */
export default function BotaoMarcarRezado({ tipo, referencia, nome, className }: Props) {
  return (
    <BotaoRegistrarHistorico
      key={referencia}
      registrar={() => registrarOracao({ tipo, referencia, nome })}
      rotulo="Marcar como rezado"
      rotuloFeito="Registrado no histórico"
      icone={HandHeart}
      conviteLogin="Para guardar o seu histórico,"
      linkVer={{ href: "/historico", rotulo: "Ver meu histórico" }}
      className={className}
    />
  );
}

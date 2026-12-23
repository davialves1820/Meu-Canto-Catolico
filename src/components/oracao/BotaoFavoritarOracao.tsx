"use client";

import BotaoFavoritar from "@/components/shared/BotaoFavoritar";
import { useFavoritos } from "@/lib/client/hooks/favoritos/useFavoritos";

/** Favoritar a partir da página própria de uma oração (/oracoes/ave-maria). */
export default function BotaoFavoritarOracao({ slug }: { slug: string }) {
  const { ehFavorito, alternar } = useFavoritos("oracoes");
  return <BotaoFavoritar variante="rotulo" favorito={ehFavorito(slug)} aoAlternar={() => alternar(slug)} />;
}

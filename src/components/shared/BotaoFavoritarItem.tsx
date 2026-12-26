"use client";

import BotaoFavoritar from "@/components/shared/BotaoFavoritar";
import { useFavoritos } from "@/lib/client/hooks/favoritos/useFavoritos";
import type { TipoFavorito } from "@/lib/client/favoritos";

interface Props {
  tipo: TipoFavorito;
  slug: string;
  /** Para o rótulo: "santo", "novena". */
  item: string;
  className?: string;
}

/** Favoritar a partir da página própria de um item (um santo, uma novena). */
export default function BotaoFavoritarItem({ tipo, slug, item, className }: Props) {
  const { ehFavorito, alternar } = useFavoritos(tipo);
  return (
    <BotaoFavoritar
      variante="rotulo"
      item={item}
      favorito={ehFavorito(slug)}
      aoAlternar={() => alternar(slug)}
      className={className}
    />
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { GradeComFavoritos } from "@/components/santos/SantosGrid";
import { useFavoritos } from "@/lib/client/hooks/favoritos/useFavoritos";
import type { Santo } from "@/types/santos";

interface Props {
  busca: string;
  tipo: string;
  inicial: string;
}

/**
 * Os santos favoritos, com a busca, o tipo e a inicial da página aplicados. Os favoritos vivem no
 * navegador (e na conta); o servidor só filtra a lista de slugs que recebe.
 */
export default function SantosFavoritos({ busca, tipo, inicial }: Props) {
  const favoritos = useFavoritos("santos");
  const { pronto } = favoritos;
  const [santos, setSantos] = useState<Santo[] | null>(null);
  const [erro, setErro] = useState(false);

  // A lista é buscada ao abrir e ao mudar os filtros; desfavoritar depois tira o cartão na hora,
  // sem nova busca (veja `visiveis`).
  const slugsRef = useRef(favoritos.favoritos);
  useEffect(() => {
    slugsRef.current = favoritos.favoritos;
  });

  useEffect(() => {
    if (!pronto) return;
    let cancelado = false;
    /* eslint-disable react-hooks/set-state-in-effect */
    setSantos(null);
    setErro(false);
    /* eslint-enable react-hooks/set-state-in-effect */
    fetch("/api/santos/favoritos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slugs: slugsRef.current, busca, tipo, inicial }),
      signal: AbortSignal.timeout(10_000),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((dados: { santos: Santo[] }) => !cancelado && setSantos(dados.santos))
      .catch(() => !cancelado && setErro(true));
    return () => {
      cancelado = true;
    };
  }, [pronto, busca, tipo, inicial]);

  if (erro) {
    return (
      <div role="alert" className="py-16 text-center text-on-surface-variant">
        Não foi possível carregar os seus favoritos. Tente novamente em instantes.
      </div>
    );
  }

  if (!pronto || santos === null) {
    return (
      <div className="flex justify-center py-24" role="status" aria-label="Carregando favoritos">
        <Loader2 className="motion-safe:animate-spin text-outline" aria-hidden="true" />
      </div>
    );
  }

  const visiveis = santos.filter((s) => favoritos.ehFavorito(s.slug));
  const filtrando = busca !== "" || tipo !== "Todos" || inicial !== "";

  if (visiveis.length === 0) {
    return (
      <div className="py-20 text-center border border-dashed border-outline-variant">
        <p className="text-on-surface-variant font-body-md">
          {filtrando || favoritos.favoritos.length > 0
            ? "Nenhum santo favorito para os filtros selecionados."
            : "Você ainda não favoritou nenhum santo. Toque no coração de um santo para guardá-lo aqui."}
        </p>
        <Link
          href={filtrando ? "/santos?favoritos=1" : "/santos"}
          className="text-secondary font-label-sm mt-4 inline-block uppercase tracking-widest hover:underline"
        >
          {filtrando ? "Limpar filtros" : "Explorar santos"}
        </Link>
      </div>
    );
  }

  return <GradeComFavoritos santos={visiveis} favoritos={favoritos} />;
}

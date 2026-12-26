"use client";

import { Heart } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

/** Liga e desliga "Favoritos" na lista de santos; vale junto com a busca, o tipo e a inicial. */
export default function FiltroFavoritosSantos() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ativo = searchParams.get("favoritos") === "1";

  const alternar = () => {
    const q = new URLSearchParams(searchParams.toString());
    if (ativo) q.delete("favoritos");
    else q.set("favoritos", "1");
    q.delete("pagina");
    router.push(`/santos?${q.toString()}`, { scroll: false });
  };

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={alternar}
        aria-pressed={ativo}
        className={`inline-flex items-center gap-2 px-8 py-2 text-[11px] font-bold uppercase tracking-widest transition-all border ${
          ativo
            ? "bg-primary text-on-primary border-primary shadow-sm"
            : "bg-transparent text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary"
        }`}
      >
        <Heart size={14} aria-hidden="true" fill={ativo ? "currentColor" : "none"} />
        Favoritos
      </button>
    </div>
  );
}

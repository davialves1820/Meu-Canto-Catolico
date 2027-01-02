"use client";

import Link from "next/link";
import { BookOpen, Check } from "lucide-react";
import type { ItemDoDia } from "@/lib/shared/planoLeitura";

export const rotuloItem = (i: ItemDoDia) => `${i.nome} ${i.capitulo}`;

/** Uma linha do plano: marcar como lido e abrir o capítulo no leitor. */
export function LinhaCapitulo({ item, aoAlternar }: { item: ItemDoDia; aoAlternar: (i: ItemDoDia) => void }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3">
      <button
        type="button"
        onClick={() => aoAlternar(item)}
        aria-pressed={item.lido}
        aria-label={item.lido ? `Desmarcar ${rotuloItem(item)}` : `Marcar ${rotuloItem(item)} como lido`}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
          item.lido ? "border-primary bg-primary text-on-primary" : "border-outline text-transparent hover:border-primary"
        }`}
      >
        <Check className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className={`flex-1 ${item.lido ? "text-on-surface-variant line-through" : "text-on-surface"}`}>
        {rotuloItem(item)}
      </span>
      <Link
        href={`/biblia/${encodeURIComponent(item.nome)}/${item.capitulo}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <BookOpen className="h-4 w-4" aria-hidden="true" /> Ler
      </Link>
    </li>
  );
}

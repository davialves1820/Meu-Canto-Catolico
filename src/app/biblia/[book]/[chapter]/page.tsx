import { getLivro } from "@/lib/server/services/biblia";
import LeitorBiblia from "@/components/biblia/leitor-biblia/LeitorBiblia";
import { BibleChapterSkeleton } from "@/components/ui/skeletons";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Suspense } from "react";
import { type PropsPaginaCapitulo } from "@/types/biblia";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { descricaoCapituloBiblia } from "@/lib/shared/seo";
import { pageMetadata } from "@/lib/shared/pageMetadata";

export async function generateMetadata({ params }: PropsPaginaCapitulo): Promise<Metadata> {
  const { book: bookSlug, chapter: chapterStr } = await params;
  const bookName = decodeURIComponent(bookSlug);
  const livro = await getLivro(bookName);
  const capitulo = livro?.capitulos.find((c) => c.capitulo === parseInt(chapterStr, 10));
  return pageMetadata({
    title: `${bookName} ${chapterStr} | Bíblia Sagrada`,
    description: descricaoCapituloBiblia(bookName, chapterStr, capitulo?.versiculos.map((v) => v.texto) ?? []),
    path: `/biblia/${encodeURIComponent(bookName)}/${chapterStr}`,
    keywords: [bookName, `${bookName} ${chapterStr}`, "bíblia sagrada", "bíblia ave maria"],
  });
}

async function ConteudoCapitulo({ bookSlug, chapterStr, highlightVerse, }: { bookSlug: string; chapterStr: string; highlightVerse?: number }) {
  const bookName = decodeURIComponent(bookSlug);
  const chapterNumber = parseInt(chapterStr, 10);
  const bookData = await getLivro(bookName);

  if (!bookData) {
    notFound();
  }

  const chapterIndex = bookData.capitulos.findIndex((c) => c.capitulo === chapterNumber);
  if (chapterIndex === -1) {
    notFound();
  }

  return (
    <LeitorBiblia
      livro={bookData}
      indexCapituloInicial={chapterIndex}
      versiculoDestaque={highlightVerse}
    />
  );
}

export default async function PaginaCapitulo({ params, searchParams }: PropsPaginaCapitulo) {
  const { book: bookSlug, chapter: chapterStr } = await params;
  const { v } = await searchParams;
  const highlightVerse = v ? parseInt(v, 10) : undefined;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Bíblia", href: "/biblia" },
          { label: decodeURIComponent(bookSlug), href: `/biblia/${bookSlug}/1` },
          { label: `Capítulo ${chapterStr}` },
        ]}
      />
      <Suspense fallback={<BibleChapterSkeleton />}>
        <ConteudoCapitulo
          bookSlug={bookSlug}
          chapterStr={chapterStr}
          highlightVerse={highlightVerse}
        />
      </Suspense>
    </div>
  );
}
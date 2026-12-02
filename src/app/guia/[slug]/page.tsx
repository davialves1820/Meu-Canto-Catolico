import fs from "fs/promises";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownPage } from "@/components/catequese/MarkdownPage";
import { ARTIGOS_GUIA, obterArtigoGuia } from "@/config/guia";
import { pageMetadata } from "@/lib/shared/pageMetadata";

// Todos os slugs são conhecidos no build: sem isto, cada URL inventada grava um 404 no cache (ISR).
export const dynamicParams = false;

export function generateStaticParams() {
  return ARTIGOS_GUIA.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artigo = obterArtigoGuia(slug);
  if (!artigo) return {};
  return pageMetadata({
    title: artigo.titulo,
    description: artigo.resumo,
    path: `/guia/${slug}`,
    type: "article",
    keywords: artigo.palavrasChave,
  });
}

const FONTE_GUIA = (
  <p>
    Texto elaborado pelo Meu Canto Católico. As normas da Igreja citadas foram conferidas nos documentos listados em
    &quot;Fontes&quot;. Documentos, prazos e cursos de preparação seguem a prática mais comum e podem variar de uma
    diocese para outra: confirme sempre na secretaria da sua paróquia. Veja também os outros artigos do{" "}
    <Link href="/guia" className="text-primary underline font-semibold hover:no-underline transition-colors">
      Guia Prático
    </Link>
    .
  </p>
);

export default async function ArtigoGuiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artigo = obterArtigoGuia(slug);
  if (!artigo) notFound();

  const content = await fs.readFile(path.join(process.cwd(), "data/guia", `${slug}.md`), "utf8");

  return (
    <MarkdownPage
      content={content}
      title={artigo.titulo}
      backHref="/guia"
      backLabel="Voltar para o Guia Prático"
      description={artigo.resumo}
      path={`/guia/${slug}`}
      breadcrumbItems={[{ label: "Guia Prático", href: "/guia" }, { label: artigo.tema }]}
      fonte={FONTE_GUIA}
    />
  );
}

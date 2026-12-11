import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Bug, ExternalLink, GitPullRequest, Heart, Lightbulb } from "lucide-react";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import IconeGithub from "@/components/shared/IconeGithub";
import { pageMetadata } from "@/lib/shared/pageMetadata";
import { siteConfig } from "@/config/site";
import { RECURSOS } from "@/config/recursos";

export const metadata: Metadata = pageMetadata({
  title: "Sobre o projeto",
  description:
    "Conheça o Meu Canto Católico: um projeto aberto que reúne Bíblia, Catecismo, Liturgia Diária, Santos, Orações e mais em um só lugar. Veja como contribuir no GitHub.",
  path: "/sobre",
  keywords: ["sobre o meu canto católico", "projeto católico open source", "contribuir"],
});

const FUNCIONALIDADES = [
  { href: "/biblia", titulo: "Bíblia Sagrada", descricao: "Leitura por livro e capítulo, com busca por versículo." },
  { href: "/catecismo", titulo: "Catecismo", descricao: "O texto integral do Catecismo da Igreja Católica." },
  { href: "/liturgia", titulo: "Liturgia Diária", descricao: "As leituras e o Evangelho de cada dia." },
  { href: "/calendario", titulo: "Calendário Litúrgico", descricao: "Tempos, festas e a cor litúrgica do dia." },
  { href: "/santos", titulo: "Santos", descricao: "O santoral e o santo do dia." },
  { href: "/oracoes", titulo: "Orações", descricao: "As principais orações católicas reunidas." },
  { href: "/catequese", titulo: "Catequese e Guia Prático", descricao: "Sacramentos, Missa, festas e situações do dia a dia." },
  { href: "/noticias", titulo: "Notícias", descricao: "As notícias do Vatican News." },
] as const;

const FONTES = [
  { nome: "Vatican News", uso: "Notícias", href: "https://www.vaticannews.va/pt.rss.xml" },
  { nome: "Santa Sé", uso: "Catecismo da Igreja Católica", href: "https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html" },
  { nome: "Romcal", uso: "Calendário litúrgico", href: "https://www.romcal.net/" },
  { nome: "Dancrf/liturgia-diaria", uso: "Liturgia Diária", href: "https://github.com/Dancrf/liturgia-diaria" },
  { nome: "fidalgobr/bibliaAveMariaJSON", uso: "Bíblia Sagrada", href: "https://github.com/fidalgobr/bibliaAveMariaJSON" },
  { nome: "Padre Paulo Ricardo", uso: "Orações", href: "https://padrepauloricardo.org/oracoes/" },
  { nome: "Biblioteca Católica", uso: "Catequese", href: "https://bibliotecacatolica.com.br/" },
  { nome: "Corações Sagrados BSB", uso: "Novenas", href: "https://coracoessagradosbsb.vercel.app/" },
  { nome: "Wikipedia", uso: "Santos", href: "https://pt.wikipedia.org/" },
] as const;

const FORMAS_DE_AJUDAR = [
  {
    Icone: Bug,
    titulo: "Relate um problema",
    texto: "Encontrou um erro de texto, um link quebrado ou algo que não funciona? Abra uma issue.",
  },
  {
    Icone: Lightbulb,
    titulo: "Sugira uma ideia",
    texto: "Tem uma funcionalidade ou um conteúdo que faria falta? Conte para nós nas issues.",
  },
  {
    Icone: GitPullRequest,
    titulo: "Envie código ou correções",
    texto: "Faça um fork, crie uma branch e abra um pull request. Correções de conteúdo também são muito bem-vindas.",
  },
] as const;

export default function SobrePage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-surface-container-low py-16 md:py-24">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, var(--color-primary) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Breadcrumb items={[{ label: "Sobre" }]} className="mb-6 justify-center" />
          <p className="font-label-sm mb-2 text-secondary">{siteConfig.name}</p>
          <h1 className="font-headline-xl text-primary mb-6">Sobre o projeto</h1>
          <p className="font-body-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Um lugar só para a vida de fé: a Palavra, a liturgia, a doutrina e a oração de cada dia, de graça e
            de código aberto.
          </p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop py-14 md:py-20 space-y-16">
        <section aria-labelledby="o-que-e">
          <h2 id="o-que-e" className="font-headline-md text-primary mb-4">O que é o Meu Canto Católico</h2>
          <div className="space-y-4 font-body-md text-on-surface-variant leading-relaxed">
            <p>
              O Meu Canto Católico é uma plataforma que reúne, em um só site, o que costuma ficar espalhado: a
              Bíblia, o Catecismo da Igreja Católica, a Liturgia Diária, o Calendário Litúrgico, os Santos, as
              Orações, as Novenas, o Rosário, o exame de consciência para a Confissão, a Catequese e as
              notícias do Vaticano. Há pesquisa em todo o site e, se você quiser, uma conta para guardar o seu
              progresso.
            </p>
            <p>
              É um projeto pessoal, feito com carinho e mantido de forma independente. Não é um site oficial
              da Igreja nem de nenhuma diocese ou instituição.
            </p>
          </div>
        </section>

        <section aria-labelledby="objetivo">
          <h2 id="objetivo" className="font-headline-md text-primary mb-4">Nosso objetivo</h2>
          <div className="space-y-4 font-body-md text-on-surface-variant leading-relaxed">
            <p>
              Facilitar o acesso à fé católica no dia a dia. A ideia é que qualquer pessoa, no celular ou no
              computador, consiga abrir o Evangelho do dia, rezar o terço, conhecer um santo ou tirar uma
              dúvida de catequese sem precisar procurar em vários lugares.
            </p>
            <p>
              Por isso o site é gratuito, rápido, funciona bem no celular e pode ser instalado como aplicativo.
              O conteúdo vem de fontes católicas conhecidas, listadas abaixo, para que você possa conferir a
              origem de cada texto.
            </p>
          </div>
        </section>

        <section aria-labelledby="o-que-encontrar">
          <h2 id="o-que-encontrar" className="font-headline-md text-primary mb-6">O que você encontra aqui</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FUNCIONALIDADES.map(({ href, titulo, descricao }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex h-full flex-col gap-1 rounded-xl border border-primary/25 bg-card p-4 transition-colors hover:border-primary"
                >
                  <span className="font-heading text-lg font-semibold text-on-surface group-hover:text-primary">
                    {titulo}
                  </span>
                  <span className="font-body-sm text-on-surface-variant">{descricao}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-body-sm text-on-surface-variant">
            Há ainda ferramentas devocionais como {RECURSOS.slice(0, 3).map((r) => r.titulo).join(", ")} e
            outras na página de{" "}
            <Link href="/recursos" className="text-primary underline underline-offset-2 hover:opacity-80">
              Recursos
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="fontes">
          <h2 id="fontes" className="font-headline-md text-primary mb-4">De onde vêm os conteúdos</h2>
          <p className="mb-4 font-body-md text-on-surface-variant leading-relaxed">
            Os textos pertencem aos seus respectivos autores e instituições. O Meu Canto Católico apenas os
            organiza e apresenta de forma prática. Fontes usadas:
          </p>
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {FONTES.map(({ nome, uso, href }) => (
              <li key={nome}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-pearl"
                >
                  <span>
                    <span className="block font-body-md font-semibold text-on-surface">{nome}</span>
                    <span className="block font-body-sm text-on-surface-variant">{uso}</span>
                  </span>
                  <ExternalLink size={16} className="shrink-0 text-primary" aria-hidden="true" />
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-body-sm text-on-surface-variant leading-relaxed">
            A exegese (explicação) da Liturgia Diária é gerada com inteligência artificial e pode conter
            imprecisões. Ela é um apoio à leitura e não substitui o Magistério da Igreja nem a orientação de um
            sacerdote ou catequista. Se encontrar algum erro em qualquer conteúdo, avise pelo GitHub.
          </p>
        </section>

        <section
          aria-labelledby="contribua"
          className="rounded-2xl border border-primary/30 bg-card p-6 md:p-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <Heart size={24} className="text-primary" aria-hidden="true" />
            <h2 id="contribua" className="font-headline-md text-primary">Contribua com o projeto</h2>
          </div>
          <p className="font-body-md text-on-surface-variant leading-relaxed mb-6">
            O código é aberto e qualquer pessoa pode ajudar, seja programando, revisando textos, sugerindo
            melhorias ou apenas avisando quando algo não está certo. Toda contribuição é bem-vinda.
          </p>

          <ul className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-3">
            {FORMAS_DE_AJUDAR.map(({ Icone, titulo, texto }) => (
              <li key={titulo} className="rounded-xl border border-border bg-surface-container-low p-4">
                <Icone size={20} className="text-primary mb-2" aria-hidden="true" />
                <h3 className="font-heading text-lg font-semibold text-on-surface mb-1">{titulo}</h3>
                <p className="font-body-sm text-on-surface-variant leading-relaxed">{texto}</p>
              </li>
            ))}
          </ul>

          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-strong px-6 py-3 font-body-md font-semibold text-on-strong transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <IconeGithub size={20} />
            Ver o projeto no GitHub <ArrowRight size={18} aria-hidden="true" />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </section>
      </div>
    </div>
  );
}

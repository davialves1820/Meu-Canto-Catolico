import Link from "next/link";
import Image from "next/image";
import { getLiturgiaDiaria } from "@/lib/server/services/liturgia";
import { buscarNoticias } from "@/lib/server/services/noticias";
import { getNovenasResumo } from "@/lib/server/services/novenas";
import { getSantosDoDia } from "@/lib/server/services/santoDoDia";
import { formatarDiaMes, hojeEmBrasilia, novenasDeHoje } from "@/lib/shared/novenas";
import { TODAS_AS_FONTES } from "@/config/feeds";
import NoticiaCard from "@/components/noticias/NoticiaCard";
import SantoDoDia from "@/components/santos/SantoDoDia";
import NovenasDoDia from "@/components/novena/NovenasDoDia";
import ExegeseButton from "@/components/liturgia/ExegeseButton";
import ContinuarLeitura from "@/components/home/ContinuarLeitura";
import MeusFavoritos from "@/components/favoritos/MeusFavoritos";
import { TITULOS_ORACOES } from "@/lib/shared/titulosOracoes";
import BotaoCompartilhar from "@/components/shared/BotaoCompartilhar";
import { resumirParaCompartilhar } from "@/lib/shared/compartilhar";
import { Leaf, Sparkles, BookOpenText, Book, ArrowRight, Newspaper, Compass, FlameKindling, Users, Cross } from "lucide-react";
import { Suspense } from "react";
import { SantoDoDiaSkeleton } from "@/components/ui/skeletons";

// As notícias e a liturgia da home mudam ao longo do dia.
export const revalidate = 3600;

const ATALHOS = [
  { href: "/biblia", rotulo: "Bíblia", Icone: Book },
  { href: "/liturgia", rotulo: "Liturgia", Icone: BookOpenText },
  { href: "/oracoes", rotulo: "Orações", Icone: Sparkles },
  { href: "/novenas", rotulo: "Novenas", Icone: FlameKindling },
  { href: "/santos", rotulo: "Santos", Icone: Users },
  { href: "/rosario", rotulo: "Rosário", Icone: Cross },
  { href: "/noticias", rotulo: "Notícias", Icone: Newspaper },
  { href: "/recursos", rotulo: "Recursos", Icone: Compass },
];

export default async function Home() {
  const now = new Date();
  const brDate = new Date(now.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));

  const day = brDate.getDate();
  const month = brDate.toLocaleString('pt-BR', { month: 'long' });
  const monthNumeric = (brDate.getMonth() + 1).toString();
  const year = brDate.getFullYear().toString();

  const [liturgia, noticiasBrutas, novenasResumo, santosDeHoje] = await Promise.all([
    getLiturgiaDiaria(day.toString(), monthNumeric, year),
    buscarNoticias(TODAS_AS_FONTES, 3),
    getNovenasResumo(),
    getSantosDoDia(),
  ]);
  // Só o necessário para o "Continuar de onde parei" (identifica a novena em andamento).
  // O que é favorito do visitante e acontece hoje (festa de santo, novena em andamento ou prestes a começar).
  const { emAndamento, emBreve } = novenasDeHoje(novenasResumo, hojeEmBrasilia());
  const hojeParaFavoritos = {
    santosDeHoje: santosDeHoje.map(({ slug, nome }) => ({ slug, nome })),
    novenasDoMomento: [
      ...emAndamento.map(({ novena, dia }) => ({
        slug: novena.slug,
        titulo: novena.titulo,
        detalhe: dia ? `hoje é o ${dia}º dia` : "hoje é domingo, não se conta",
      })),
      ...emBreve.map(({ novena, inicio }) => ({
        slug: novena.slug,
        titulo: novena.titulo,
        detalhe: `começa em ${formatarDiaMes(inicio)}`,
      })),
    ],
  };
  const novenasBasicas = novenasResumo.map(({ slug, titulo, totalDias }) => ({ slug, titulo, totalDias }));
  // buscarNoticias busca até 3 por fonte antes de misturar — corta pra exatamente
  // 3 no total, pra manter a grade de destaque da home em 3 colunas.
  const noticias = noticiasBrutas.slice(0, 3);

  return (
    <div>
      <div className="max-w-[1200px] mx-auto pb-24">
        <h1 className="sr-only">
          Meu Canto Católico — Liturgia Diária, Bíblia, Santos e Orações
        </h1>

        {/* Hoje: o Evangelho do dia logo na primeira dobra */}
        <section className="relative flex items-center justify-center px-5 pt-10 pb-12 md:pt-14 md:pb-16 overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-15 dark:opacity-10" aria-hidden="true">
            <Image
              alt=""
              className="object-cover grayscale"
              src="/images/hero-interior.png"
              fill
              sizes="(min-width: 1200px) 1200px, 100vw"
              priority
            />
          </div>
          <div className="absolute inset-0 z-10" style={{ background: "linear-gradient(180deg, hsl(var(--background) / 0) 0%, hsl(var(--background)) 100%)" }} />
          <div className="liturgical-glow z-[15]" aria-hidden="true" />

          <div className="relative z-20 w-full max-w-3xl text-center">
            {liturgia ? (
              <div className="bg-card/90 backdrop-blur-sm border border-primary/30 p-6 md:p-12 liturgical-card-glow">
                <p className="text-[12px] font-semibold uppercase text-primary tracking-[0.3em] mb-2">
                  {day} de {month}
                </p>
                <p className="text-[13px] font-bold uppercase tracking-tight text-foreground mb-6">{liturgia.liturgia}</p>
                <h2 className="font-heading text-3xl md:text-4xl mb-4 text-primary italic">Evangelho {liturgia.evangelho.referencia}</h2>
                <p className="font-sans text-[16px] md:text-[18px] text-soft italic mb-8 leading-relaxed line-clamp-5">
                  &quot;{liturgia.evangelho.texto}&quot;
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link href="/liturgia" className="inline-block bg-strong text-on-strong px-10 py-4 text-[13px] font-bold uppercase tracking-[0.2em] hover:bg-primary transition-colors active:scale-95 shadow-lg">
                    Ler Liturgia Completa
                  </Link>

                  <Suspense fallback={null}>
                    <ExegeseButton liturgia={liturgia} />
                  </Suspense>

                  <BotaoCompartilhar
                    caminho="/liturgia"
                    titulo={`${liturgia.liturgia} — Evangelho ${liturgia.evangelho.referencia}`}
                    texto={`Evangelho ${liturgia.evangelho.referencia}: “${resumirParaCompartilhar(liturgia.evangelho.texto)}”`}
                    className="px-10 py-4 text-[13px] tracking-[0.2em]"
                  />
                </div>
              </div>
            ) : (
              <div className="py-10">
                <span className="text-[12px] font-semibold text-primary uppercase tracking-[0.4em] mb-6 block">Sacer Quotidianus</span>
                <p className="font-heading text-4xl md:text-5xl text-primary italic leading-tight">
                  &quot;A caridade é o centro que une todas as virtudes.&quot;
                </p>
              </div>
            )}

            {liturgia && (
              <figure className="mt-8">
                <blockquote className="font-heading text-xl md:text-2xl text-primary italic leading-snug">
                  &quot;A caridade é o centro que une todas as virtudes.&quot;
                </blockquote>
                <figcaption className="mt-2 text-[12px] font-semibold text-soft tracking-[0.3em] uppercase">— Santo Agostinho</figcaption>
              </figure>
            )}
          </div>
        </section>

        {/* Retomar a última leitura (some se o visitante nunca leu nada) */}
        <ContinuarLeitura novenas={novenasBasicas} />

        {/* Favoritos: orações, santos e novenas (some se não houver nenhum) */}
        <MeusFavoritos
          oracoes={TITULOS_ORACOES}
          novenas={novenasResumo.map(({ slug, titulo }) => ({ slug, titulo }))}
          hoje={hojeParaFavoritos}
          ocultarSeVazio
          limite={4}
          className="px-5 md:px-16 pt-4 pb-2"
        />

        {/* Atalhos */}
        <section className="px-5 md:px-16 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {ATALHOS.map(({ href, rotulo, Icone }) => (
              <Link
                key={href}
                className="flex flex-col items-center p-6 md:p-8 bg-surface-container-low hover:bg-pearl transition-all group border border-primary/30 motion-safe:hover:-translate-y-1 duration-300"
                href={href}
              >
                <Icone size={32} className="text-primary mb-4 motion-safe:group-hover:scale-110 transition-transform" />
                <span className="text-[12px] font-semibold uppercase tracking-widest text-foreground">{rotulo}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Santo do Dia */}
        <Suspense fallback={<SantoDoDiaSkeleton />}>
          <SantoDoDia />
        </Suspense>

        {/* Novenas de Hoje */}
        <NovenasDoDia />

        {/* Divider */}
        <div className="px-5 md:px-16">
          <div className="gold-divider" />
        </div>

        {/* Notícias Grid */}
        <section className="px-5 md:px-16 py-20">
          <div className="flex flex-col md:flex-row justify-between items-baseline mb-12 border-b border-border pb-4">
            <div>
              <span className="text-[12px] font-semibold text-primary uppercase tracking-[0.3em] mb-2 block">Mundus</span>
              <h2 className="font-heading text-4xl text-primary">Notícias</h2>
            </div>
            <Link className="text-[12px] font-semibold uppercase tracking-[0.2em] text-soft hover:text-primary flex items-center gap-2 mt-4 md:mt-0 transition-colors" href="/noticias">
              Ver todas as notícias <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {noticias.map((n) => (
              <NoticiaCard key={n.id} noticia={n} />
            ))}
          </div>
        </section>

        {/* Sacred Divider */}
        <div className="flex items-center justify-center py-24">
          <div className="h-px w-32 bg-gradient-to-r from-transparent to-primary/40"></div>
          <Leaf size={18} className="text-primary mx-6" />
          <div className="h-px w-32 bg-gradient-to-l from-transparent to-primary/40"></div>
        </div>
      </div>
    </div>
  );
}
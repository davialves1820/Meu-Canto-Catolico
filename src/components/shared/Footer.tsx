import Link from "next/link";
import { Church, PencilLine } from "lucide-react";
import { siteConfig } from "@/config/site";
import RodapeTempoLiturgico from "@/components/shared/RodapeTempoLiturgico";
import BotaoInstalarApp from "@/components/shared/BotaoInstalarApp";
import IconeGithub from "@/components/shared/IconeGithub";

const LINKS = [
  { label: "Liturgia Diária", href: "/liturgia" },
  { label: "Bíblia Sagrada", href: "/biblia" },
  { label: "Santoral", href: "/santos" },
  { label: "Orações", href: "/oracoes" },
  { label: "Calendário Litúrgico", href: "/calendario" },
  { label: "Catecismo", href: "/catecismo" },
  { label: "Catequese", href: "/catequese" },
  { label: "Guia Prático", href: "/guia" },
  { label: "Santo Rosário", href: "/rosario" },
  { label: "Confissão", href: "/confissao" },
  { label: "Notícias", href: "/noticias" },
  { label: "Recursos", href: "/recursos" },
  { label: "Sobre o projeto", href: "/sobre" },
] as const;

const LINK_EXTERNO =
  "inline-flex items-center gap-2 font-body-sm text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded";

export default function Footer() {
  return (
    <footer className="border-t border-primary/10 bg-background">
      <div className="container mx-auto px-5 md:px-16 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-3 group" aria-label={`${siteConfig.name} — Página Inicial`}>
              <Church size={22} className="text-strong" aria-hidden="true" />
              <span className="font-sans text-[13px] leading-[20px] tracking-[0.2em] font-bold uppercase text-strong">
                {siteConfig.name}
              </span>
            </Link>
            <p className="mt-4 font-body-sm text-on-surface-variant leading-relaxed">
              {siteConfig.description}
            </p>
          </div>

          <nav aria-label="Links do rodapé">
            <h2 className="font-label-sm text-[12px] uppercase tracking-widest text-primary mb-4">
              Explorar
            </h2>
            <ul className="grid grid-cols-2 gap-x-10 gap-y-3">
              {LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-label-sm text-[12px] uppercase tracking-widest text-primary mb-4">
              Hoje e ajuda
            </h2>
            <RodapeTempoLiturgico />
            <ul className="mt-5 space-y-3">
              <li>
                <BotaoInstalarApp />
              </li>
              <li>
                <a
                  href={`${siteConfig.github}/issues/new`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK_EXTERNO}
                >
                  <PencilLine size={16} aria-hidden="true" />
                  Sugerir correção ou ideia
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </li>
              <li>
                <a href={siteConfig.github} target="_blank" rel="noopener noreferrer" className={LINK_EXTERNO}>
                  <IconeGithub size={16} />
                  Contribuir no GitHub
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-primary/10 text-center">
          <p className="font-label-sm text-[12px] text-on-surface-variant">
            © {new Date().getFullYear()} {siteConfig.name}. Todos os direitos reservados.
          </p>
          <p className="mt-2 font-label-sm text-[12px] text-on-surface-variant">
            <Link href="/privacidade" className="hover:text-primary hover:underline underline-offset-2">
              Privacidade
            </Link>
            {" · "}
            <Link href="/termos" className="hover:text-primary hover:underline underline-offset-2">
              Termos de uso
            </Link>
            {" · "}
            Desenvolvido por{" "}
            <a
              href="https://site-davi-five.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline underline-offset-2"
            >
              Davi Alves Rodrigues
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

import { HandHeart, Cross, HeartHandshake, Flame, Calendar, Users, History, ScrollText, FlameKindling, Signpost, type LucideIcon } from "lucide-react";

export interface ItemRecurso {
  href: string;
  icone: LucideIcon;
  titulo: string;
  descricao: string;
}

/** Ferramentas devocionais e páginas de referência agrupadas em /recursos e no menu do Header. */
export const RECURSOS: ItemRecurso[] = [
  {
    href: "/oracoes",
    icone: HandHeart,
    titulo: "Orações",
    descricao: "As principais orações católicas, por categoria, para rezar e consultar.",
  },
  {
    href: "/rosario",
    icone: Cross,
    titulo: "Rosário",
    descricao: "Reze o terço oração por oração, com os mistérios do dia.",
  },
  {
    href: "/novenas",
    icone: FlameKindling,
    titulo: "Novenas",
    descricao: "Mais de cem novenas completas, com as novenas de hoje e seu progresso dia a dia.",
  },
  {
    href: "/confissao",
    icone: HeartHandshake,
    titulo: "Confissão",
    descricao: "Exame de consciência para se preparar para a Reconciliação.",
  },
  {
    href: "/catecismo",
    icone: ScrollText,
    titulo: "Catecismo",
    descricao: "O Catecismo da Igreja Católica completo, com busca por tema ou parágrafo.",
  },
  {
    href: "/catequese",
    icone: Flame,
    titulo: "Catequese",
    descricao: "Artigos sobre os sacramentos e a doutrina da Igreja.",
  },
  {
    href: "/guia",
    icone: Signpost,
    titulo: "Guia Prático",
    descricao: "Requisitos, documentos e passo a passo para os sacramentos e as situações práticas da vida de fé.",
  },
  {
    href: "/calendario",
    icone: Calendar,
    titulo: "Calendário",
    descricao: "O calendário litúrgico do ano, com festas e celebrações.",
  },
  {
    href: "/santos",
    icone: Users,
    titulo: "Santos",
    descricao: "Santoral e hagiografia: vida e padroeiros dos santos.",
  },
  {
    href: "/historia-da-salvacao",
    icone: History,
    titulo: "Linha do Tempo da Bíblia",
    descricao: "A História da Salvação evento a evento, da Criação ao Apocalipse.",
  },
];

export interface Santo {
  nome: string;
  slug: string;
  url: string;
  tipo: string;
  resumo: string;
  imagem_url: string;
  imagem_nome: string;
  data_festa: string;
  nascimento: string;
  morte: string;
  padroeiro_de: string;
  venerado_em: string;
  canonizado_por: string;
  categorias: string[];
}

export interface OpcoesBuscaSantos {
  tipo?: string;
  busca?: string;
  pagina?: number;
  porPagina?: number;
  inicial?: string;
  /** Só estes santos (os favoritos de quem pediu). */
  slugs?: string[];
}

export interface PropsPaginaSantos {
  searchParams: Promise<{ tipo?: string; busca?: string; pagina?: string; inicial?: string; favoritos?: string }>;
}

export interface PropsPaginacao {
  pagina: number;
  totalPaginas: number;
  tipo: string;
  busca: string;
  inicial: string;
}

export interface PropsPaginaDetalheSanto {
  params: Promise<{ slug: string }>;
}

export interface PropsGradeSantos {
  santos: Santo[];
}

export interface PropsCartaoSanto {
  santo: Santo;
}

export interface PropsLinkExternoSanto {
  href: string;
}

export interface PropsAlfabetoSantos {
  inicialAtiva: string;
}

export interface PropsFiltrosSantos {
  tipos: string[];
  tipoAtivo: string;
}

export interface PropsBuscaSantos {
  valorInicial: string;
}

export type SantoResumo = Pick<
  Santo,
  "nome" | "slug" | "tipo" | "imagem_url" | "data_festa" | "padroeiro_de"
>;

/** Índice "MM-DD" -> santos cuja festa cai nesse dia, cobrindo o ano todo. */
export type CalendarioSantos = Record<string, SantoResumo[]>;

export interface PropsCalendarioSantosView {
  calendario: CalendarioSantos;
  mesInicial: number;
  diaInicial: number;
}

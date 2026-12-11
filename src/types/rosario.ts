import type { SecaoSequencia } from "@/lib/rosario/sequencia";

/**
 * Modelo de dados do Rosário Interativo.
 * O conteúdo (mistérios e orações) vive em src/data/*.json e src/config/rosario.ts;
 * este arquivo define apenas os tipos. Cores e fontes seguem os tokens globais do site
 * (text-primary, text-on-surface-variant, font-headline-xl, etc. — ver globals.css).
 */

export type SlugMisterio = "gozosos" | "dolorosos" | "gloriosos" | "luminosos";

export interface Misterio {
  numero: number;
  nome: string;
  meditacao: string;
  fruto: string;
}

export interface GrupoMisterio {
  slug: SlugMisterio;
  nome: string;
  dias: string[];
  cor: string;
  bgCor: string;
  emoji: string;
  descricao: string;
  misterios: Misterio[];
}

/** Tipo de oração/conta representada em um ponto da sequência do terço. */
export type TipoConta =
  | "cruz"
  | "creio"
  | "pai-nosso"
  | "ave-maria"
  | "gloria"
  | "o-meu-jesus"
  | "salve-rainha";

export interface Oracao {
  titulo: string;
  slug: string;
  texto: string;
  referencia?: string;
}

/** Um passo (conta) na sequência completa de orações do terço. */
export interface PassoRosario {
  /** Posição sequencial única, 0-based. */
  ordem: number;
  tipo: TipoConta;
  oracaoSlug: string;
  /** Rótulo curto exibido junto à conta / no painel, ex: "3ª Ave-Maria". */
  rotulo: string;
  /** Índice (0-4) do mistério/dezena ao qual este passo pertence; ausente na introdução. */
  grupoIndex?: number;
  /** Posição da Ave-Maria dentro da dezena (1-10), quando aplicável. */
  posicaoNaDezena?: number;
}

export const TAMANHO_FONTE_MIN = 14;
export const TAMANHO_FONTE_MAX = 24;
export const TAMANHO_FONTE_PASSO = 2;

export interface ProgressoRosario {
  misterioSlug: SlugMisterio;
  passoIndex: number;
  concluidos: number[];
  atualizadoEm: number;
}

export interface PreferenciasRosario {
  tamanhoFonte: number;
  modoFoco: boolean;
}

export interface PropsMysterySelector {
  grupos: GrupoMisterio[];
  misterioSlug: SlugMisterio;
  slugRecomendadoHoje: SlugMisterio;
  onSelecionar: (slug: SlugMisterio) => void;
}

export interface PropsProgressBar {
  concluidosCount: number;
  total: number;
}

export interface PropsPrayerPanel {
  grupo: GrupoMisterio;
  passo: PassoRosario | null;
  oracao: Oracao | null;
  tamanhoFonte: number;
  /** Seção (introdução, dezena ou orações finais) à qual o passo atual pertence. */
  secao: SecaoSequencia;
  passoIndex: number;
  concluidos: Set<number>;
  onSelecionarPasso: (indice: number) => void;
}

export interface PropsControls {
  temAnterior: boolean;
  /** Já está na última oração: o botão principal passa a "Concluir terço". */
  ultimo: boolean;
  iniciado: boolean;
  onProxima: () => void;
  onAnterior: () => void;
  onConcluir: () => void;
}

export interface PropsFerramentas {
  modoFoco: boolean;
  podeContinuar: boolean;
  iniciado: boolean;
  tamanhoFonte: number;
  onAumentarFonte: () => void;
  onDiminuirFonte: () => void;
  onAlternarModoFoco: () => void;
  onReiniciar: () => void;
  onContinuar: () => void;
}

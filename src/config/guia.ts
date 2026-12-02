/**
 * Manifesto do Guia de Sacramentos e Situações Práticas.
 * Cada artigo tem o texto em data/guia/<slug>.md. Adicionar um artigo aqui propaga para:
 * - generateStaticParams de /guia/[slug]
 * - a lista e a busca de /guia
 * - a busca global e o sitemap
 */

export type CategoriaGuia = "sacramentos" | "situacoes";

export interface ArtigoGuia {
  slug: string;
  titulo: string;
  /** Uma ou duas frases: aparece no cartão, na busca e na meta description. */
  resumo: string;
  categoria: CategoriaGuia;
  /** Tema usado no filtro (normalmente o sacramento). */
  tema: string;
  /** Termos que as pessoas pesquisam e que nem sempre estão no título. */
  palavrasChave: string[];
}

export const CATEGORIAS_GUIA: { id: CategoriaGuia; titulo: string; descricao: string }[] = [
  {
    id: "sacramentos",
    titulo: "Sacramentos",
    descricao: "Requisitos, documentos e preparação para receber os sacramentos.",
  },
  {
    id: "situacoes",
    titulo: "Situações práticas",
    descricao: "O que fazer em momentos específicos da vida de fé.",
  },
];

export const ARTIGOS_GUIA: ArtigoGuia[] = [
  {
    slug: "documentos-para-batismo",
    titulo: "Documentos para o Batismo: o que levar e quem pode ser padrinho",
    resumo:
      "O passo a passo para batizar uma criança: onde procurar, documentos dos pais e dos padrinhos, curso de preparação e os requisitos da Igreja para padrinhos e madrinhas.",
    categoria: "sacramentos",
    tema: "Batismo",
    palavrasChave: [
      "batismo",
      "batizado",
      "batizar",
      "documentos batismo",
      "padrinho",
      "madrinha",
      "requisitos padrinho",
      "curso de batismo",
      "certidão de batismo",
      "batismo de adulto",
    ],
  },
  {
    slug: "crisma",
    titulo: "Crisma: requisitos, documentos e padrinho",
    resumo:
      "Quem pode ser crismado, a preparação na paróquia, os documentos, quem pode ser padrinho de Crisma e o caso dos adultos que vão casar sem ter sido crismados.",
    categoria: "sacramentos",
    tema: "Crisma",
    palavrasChave: [
      "crisma",
      "confirmação",
      "crismar",
      "padrinho de crisma",
      "madrinha de crisma",
      "documentos crisma",
      "crisma de adulto",
      "catequese de crisma",
    ],
  },
  {
    slug: "primeira-comunhao",
    titulo: "Primeira Comunhão: idade, catequese e documentos",
    resumo:
      "Com que idade a criança faz a Primeira Comunhão, como funciona a catequese, o que a paróquia pede e como fica a situação de adolescentes e adultos.",
    categoria: "sacramentos",
    tema: "Eucaristia",
    palavrasChave: [
      "primeira comunhão",
      "eucaristia",
      "catequese infantil",
      "comunhão",
      "idade primeira comunhão",
      "jejum eucarístico",
      "comungar",
      "adulto primeira comunhão",
    ],
  },
  {
    slug: "uncao-dos-enfermos",
    titulo: "Unção dos Enfermos: quem pode receber e como pedir",
    resumo:
      "Quando chamar o padre, quem pode receber a Unção, como preparar a casa ou o quarto do hospital e a ordem dos sacramentos para quem está em perigo de morte.",
    categoria: "sacramentos",
    tema: "Unção dos Enfermos",
    palavrasChave: [
      "unção dos enfermos",
      "extrema-unção",
      "doente",
      "hospital",
      "padre para doente",
      "cirurgia",
      "idoso",
      "viático",
      "moribundo",
      "últimos sacramentos",
    ],
  },
  {
    slug: "casamento-na-igreja",
    titulo: "Como casar na Igreja: requisitos e documentos",
    resumo:
      "Quem pode casar, com quanta antecedência procurar a paróquia, o processo de habilitação, o curso de noivos e a lista de documentos, inclusive para o efeito civil.",
    categoria: "sacramentos",
    tema: "Matrimônio",
    palavrasChave: [
      "casamento",
      "casar",
      "matrimônio",
      "noivos",
      "documentos casamento",
      "habilitação matrimonial",
      "proclamas",
      "curso de noivos",
      "efeito civil",
      "testemunhas",
      "padrinhos de casamento",
    ],
  },
  {
    slug: "batismo-em-emergencia",
    titulo: "Batismo em perigo de morte: como qualquer pessoa pode batizar",
    resumo:
      "Em perigo de morte, qualquer pessoa pode batizar. Veja quando fazer, as palavras exatas, como usar a água e o que fazer depois.",
    categoria: "situacoes",
    tema: "Batismo",
    palavrasChave: [
      "batismo de emergência",
      "batismo de urgência",
      "perigo de morte",
      "batizar no hospital",
      "bebê na UTI",
      "recém-nascido",
      "leigo pode batizar",
      "fórmula do batismo",
      "batismo condicional",
    ],
  },
  {
    slug: "falecimento-e-exequias",
    titulo: "Quando alguém falece: exéquias, Missa de sétimo dia e cremação",
    resumo:
      "O que fazer quando um familiar está morrendo ou falece: chamar o padre, a celebração das exéquias, a Missa de sétimo dia, o que a Igreja ensina sobre a cremação e como rezar pelos falecidos.",
    categoria: "situacoes",
    tema: "Falecimento",
    palavrasChave: [
      "falecimento",
      "morte",
      "velório",
      "enterro",
      "funeral",
      "exéquias",
      "missa de sétimo dia",
      "missa de 7º dia",
      "cremação",
      "cinzas",
      "luto",
      "rezar pelos mortos",
    ],
  },
  {
    slug: "indulgencias",
    titulo: "Indulgências: o que são e como obter",
    resumo:
      "As condições para a indulgência plenária e a parcial, como aplicá-las aos falecidos e as obras mais conhecidas que a Igreja enriquece com indulgência.",
    categoria: "situacoes",
    tema: "Indulgências",
    palavrasChave: [
      "indulgência",
      "indulgência plenária",
      "indulgência parcial",
      "purgatório",
      "falecidos",
      "finados",
      "almas",
      "intenções do papa",
      "manual das indulgências",
    ],
  },
  {
    slug: "jejum-e-abstinencia",
    titulo: "Jejum e abstinência: quando e quem deve fazer",
    resumo:
      "Os dias de jejum e de abstinência de carne, as idades em que a obrigação vale, quem está dispensado, a penitência da sexta-feira e o jejum antes da Comunhão.",
    categoria: "situacoes",
    tema: "Penitência",
    palavrasChave: [
      "jejum",
      "abstinência",
      "carne",
      "quarta-feira de cinzas",
      "sexta-feira santa",
      "sexta-feira",
      "quaresma",
      "penitência",
      "jejum eucarístico",
    ],
  },
];

export function obterArtigoGuia(slug: string): ArtigoGuia | undefined {
  return ARTIGOS_GUIA.find((a) => a.slug === slug);
}

/** Temas na ordem em que aparecem no manifesto, sem repetição. */
export const TEMAS_GUIA: string[] = [...new Set(ARTIGOS_GUIA.map((a) => a.tema))];

import type { Leitura, LiturgiaDiaria, Salmo } from "@/types/liturgia";

interface OpcaoV3 {
  referencia: string;
  titulo?: string;
  refrao?: string;
  texto: string;
}

interface LeituraV3 {
  ordem: number;
  tipo: string;
  rotulo: string;
  opcoes: OpcaoV3[];
}

interface CelebracaoV3 {
  liturgia: string;
  cor: string;
  principal?: boolean;
  oracoes?: { coleta?: string; oferendas?: string; comunhao?: string };
  antifonas?: { entrada?: string; comunhao?: string };
  leituras?: LeituraV3[];
}

export interface RespostaLiturgiaV3 {
  data: string;
  celebracoes?: CelebracaoV3[];
}

function primeiraOpcao(leituras: LeituraV3[], tipo: string): OpcaoV3 | undefined {
  return leituras.find((l) => l.tipo === tipo)?.opcoes?.[0];
}

function paraLeitura(opcao: OpcaoV3): Leitura {
  return { referencia: opcao.referencia, titulo: opcao.titulo ?? "", texto: opcao.texto };
}

/**
 * Converte a resposta da API V3 (celebrações com leituras e opções) para o
 * formato LiturgiaDiaria usado pelo site. Usa a celebração principal e, quando
 * há mais de uma opção (ex.: Evangelho longo e breve), a primeira.
 * Retorna null se faltarem as peças essenciais.
 */
export function adaptarLiturgiaV3(resposta: RespostaLiturgiaV3): LiturgiaDiaria | null {
  const celebracoes = resposta?.celebracoes ?? [];
  const celebracao = celebracoes.find((c) => c.principal) ?? celebracoes[0];
  if (!celebracao?.leituras) return null;

  const { leituras } = celebracao;
  const leiturasSimples = leituras.filter((l) => l.tipo === "leitura").sort((a, b) => a.ordem - b.ordem);
  const primeira = leiturasSimples[0]?.opcoes?.[0];
  const segunda = leiturasSimples[1]?.opcoes?.[0];
  const salmo = primeiraOpcao(leituras, "salmo");
  const evangelho = primeiraOpcao(leituras, "evangelho");
  if (!primeira || !salmo || !evangelho) return null;

  const salmoAdaptado: Salmo = {
    referencia: salmo.referencia,
    refrao: salmo.refrao ?? "",
    texto: salmo.texto,
  };

  return {
    data: resposta.data,
    liturgia: celebracao.liturgia,
    cor: celebracao.cor,
    dia: celebracao.oracoes?.coleta ?? "",
    oferendas: celebracao.oracoes?.oferendas ?? "",
    comunhao: celebracao.oracoes?.comunhao ?? "",
    primeiraLeitura: paraLeitura(primeira),
    salmo: salmoAdaptado,
    ...(segunda ? { segundaLeitura: paraLeitura(segunda) } : {}),
    evangelho: paraLeitura(evangelho),
    antifonas: {
      entrada: celebracao.antifonas?.entrada ?? "",
      comunhao: celebracao.antifonas?.comunhao ?? "",
    },
  };
}

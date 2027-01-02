import { LiturgiaDiaria } from "@/types/liturgia";
import { cache } from "react";
import { adaptarLiturgiaV3 } from "./liturgiaV3";
import { guardarLiturgia, lerLiturgiaGuardada } from "./liturgiaCopia";
import { chaveDoDia } from "@/lib/server/utils/liturgiaCache";
import { hojeEmBrasilia } from "@/lib/shared/novenas";

const TIMEOUT_MS = 5000;
const BASE_URL = "https://liturgia.up.railway.app/v3/";

async function fetchComTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

/** Busca na API externa, sem cópia de segurança. Lança erro se a API falhar ou mudar de formato. */
export async function buscarLiturgiaDaApi(day?: string, month?: string, year?: string): Promise<LiturgiaDiaria> {
  const url = new URL(BASE_URL);
  if (day) url.searchParams.set("dia", day);
  if (month) url.searchParams.set("mes", month);
  if (year) url.searchParams.set("ano", year);

  const response = await fetchComTimeout(url.toString());
  if (!response.ok) throw new Error(`Liturgia API retornou ${response.status}`);

  const liturgia = adaptarLiturgiaV3(await response.json());
  if (!liturgia) throw new Error("Resposta da Liturgia API V3 sem as leituras esperadas");
  return liturgia;
}

/**
 * Liturgia do dia. Cada resposta boa da API vira uma cópia no banco; se a API cair, a cópia
 * do mesmo dia (quando existe) entra no lugar em vez de a página mostrar erro.
 */
export const getLiturgiaDiaria = cache(async (day?: string, month?: string, year?: string): Promise<LiturgiaDiaria | null> => {
  const chave = chaveDoDia(hojeEmBrasilia(), day, month, year);

  try {
    const liturgia = await buscarLiturgiaDaApi(day, month, year);
    if (chave) await guardarLiturgia(chave, liturgia);
    return liturgia;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("[liturgia] Timeout após", TIMEOUT_MS, "ms");
    } else {
      console.error("[liturgia] Erro ao buscar liturgia:", error);
    }
    return chave ? lerLiturgiaGuardada(chave) : null;
  }
});

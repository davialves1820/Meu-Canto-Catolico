import type { LiturgiaDiaria } from "@/types/liturgia";
import { getPrisma } from "@/lib/server/prisma";

/** Cópia da última liturgia válida de cada dia. Falhar aqui nunca pode derrubar a página. */
export async function guardarLiturgia(dia: string, liturgia: LiturgiaDiaria): Promise<void> {
  try {
    const agora = new Date();
    await getPrisma()?.liturgiaDia.upsert({
      where: { dia },
      create: { dia, dados: JSON.parse(JSON.stringify(liturgia)), atualizadoEm: agora },
      update: { dados: JSON.parse(JSON.stringify(liturgia)), atualizadoEm: agora },
    });
  } catch (error) {
    console.error("[liturgia] Não foi possível guardar a cópia do dia:", error);
  }
}

export async function lerLiturgiaGuardada(dia: string): Promise<LiturgiaDiaria | null> {
  try {
    const registro = await getPrisma()?.liturgiaDia.findUnique({ where: { dia } });
    return registro ? (registro.dados as unknown as LiturgiaDiaria) : null;
  } catch (error) {
    console.error("[liturgia] Não foi possível ler a cópia do dia:", error);
    return null;
  }
}

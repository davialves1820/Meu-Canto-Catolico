import { NextRequest, NextResponse } from "next/server";
import { getSantos } from "@/lib/server/services/santos";
import { verificarRateLimit } from "@/lib/server/utils/rateLimit";
import { MAXIMO_FAVORITOS, normalizarFavoritos } from "@/lib/client/favoritos";

const TIPOS = new Set(["Todos", "Doutor", "Apostolo"]);

/**
 * Os santos favoritos de quem pergunta, com a busca, o tipo e a inicial da lista aplicados.
 * É POST porque a lista de slugs pode ser longa demais para a URL; os dados são públicos,
 * e nada é guardado: o servidor só filtra o que o navegador já sabe que é favorito.
 */
export async function POST(request: NextRequest) {
  const bloqueado = verificarRateLimit(request, { limite: 60, janela: 60_000 });
  if (bloqueado) return bloqueado;

  try {
    const texto = await request.text();
    if (texto.length > 16_000) return NextResponse.json({ error: "Pedido grande demais." }, { status: 413 });
    const corpo = JSON.parse(texto) as Record<string, unknown>;

    if (!Array.isArray(corpo.slugs) || corpo.slugs.length > MAXIMO_FAVORITOS) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }
    const texto1 = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
    const tipo = texto1(corpo.tipo, 20) || "Todos";
    if (!TIPOS.has(tipo)) return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });

    const { santos } = await getSantos({
      slugs: normalizarFavoritos(corpo.slugs),
      tipo,
      busca: texto1(corpo.busca, 100),
      inicial: texto1(corpo.inicial, 1),
      porPagina: MAXIMO_FAVORITOS,
    });

    // "compacto": só o necessário para listar (a conta e a home), sem resumo e imagem.
    return NextResponse.json(
      { santos: corpo.compacto === true ? santos.map(({ slug, nome }) => ({ slug, nome })) : santos },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
}

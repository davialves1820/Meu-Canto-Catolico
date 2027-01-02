import { chaveValida } from "@/lib/server/services/indexNow";

export const dynamic = "force-dynamic";

/** Arquivo de verificação do IndexNow: o buscador confere que a chave enviada é a deste site. */
export function GET() {
  const chave = process.env.INDEXNOW_KEY;
  if (!chaveValida(chave)) return new Response("Not found", { status: 404 });
  return new Response(chave, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

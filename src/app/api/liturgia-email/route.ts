import { NextRequest, NextResponse } from "next/server";
import { enviarEmailConfirmacaoLiturgia } from "@/lib/server/services/email";
import { linkConfirmar, marcarConfirmacaoEnviada, registrarPedido } from "@/lib/server/services/assinaturaLiturgia";
import { normalizarEmail } from "@/lib/server/utils/emailLiturgia";
import { lerCorpo } from "@/lib/server/utils/apiUsuario";
import { verificarRateLimit } from "@/lib/server/utils/rateLimit";

const MENSAGEM = "Enviamos um e-mail para confirmar. Abra o link nele para começar a receber a liturgia.";

export async function POST(request: NextRequest) {
  const bloqueado = verificarRateLimit(request, { limite: 5, janela: 3_600_000 });
  if (bloqueado) return bloqueado;

  const corpo = await lerCorpo(request, 1_000);
  const email = normalizarEmail(corpo?.email);
  if (!email) return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });

  try {
    const pedido = await registrarPedido(email);
    if (pedido.tipo === "sem-banco") {
      return NextResponse.json({ error: "Serviço indisponível no momento." }, { status: 503 });
    }
    if (pedido.tipo === "enviar-confirmacao") {
      const enviado = await enviarEmailConfirmacaoLiturgia({ para: email, linkConfirmacao: linkConfirmar(pedido.id) });
      if (!enviado) {
        return NextResponse.json({ error: "Não foi possível enviar o e-mail agora. Tente novamente." }, { status: 503 });
      }
      await marcarConfirmacaoEnviada(pedido.id);
    }
    // Mesma resposta para endereço novo, já confirmado ou pedido recente: não revela quem assina.
    return NextResponse.json({ ok: true, message: MENSAGEM });
  } catch (error) {
    console.error("[liturgia-email]", error);
    return NextResponse.json({ error: "Não foi possível processar o pedido." }, { status: 500 });
  }
}

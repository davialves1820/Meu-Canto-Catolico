import { Resend } from "resend";

const REMETENTE = process.env.RESEND_FROM_EMAIL || undefined;

let client: Resend | null = null;

function getClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!client) {
    client = new Resend(apiKey);
  }
  return client;
}

function layout(titulo: string, corpo: string): string {
  return `
    <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; color: #1b1c19;">
      <h2 style="color: #755b00;">${titulo}</h2>
      ${corpo}
    </div>
  `;
}

async function enviar({ para, assunto, html }: { para: string; assunto: string; html: string }): Promise<boolean> {
  const resend = getClient();
  if (!resend || !REMETENTE) {
    console.error("[email] RESEND_API_KEY ou RESEND_FROM_EMAIL não configurados.");
    return false;
  }

  try {
    const { error } = await resend.emails.send({ from: REMETENTE, to: para, subject: assunto, html });
    if (error) {
      console.error("[email] Falha ao enviar via Resend:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] Erro ao enviar e-mail:", error);
    return false;
  }
}

export async function enviarEmailBoasVindas({ para, nome }: { para: string; nome: string }): Promise<boolean> {
  return enviar({
    para,
    assunto: "Bem-vindo(a) ao Meu Canto Católico",
    html: layout(
      "Sua conta foi criada",
      `
        <p>Olá, ${nome}.</p>
        <p>Sua conta no Meu Canto Católico foi criada com sucesso. Agora você pode acompanhar a Liturgia Diária, salvar suas orações favoritas e muito mais.</p>
        <p style="font-size: 13px; color: #4d4540;">Se você não criou essa conta, por favor ignore este e-mail.</p>
      `,
    ),
  });
}

export async function enviarEmailSenhaAlterada({ para, nome }: { para: string; nome: string }): Promise<boolean> {
  return enviar({
    para,
    assunto: "Sua senha foi alterada — Meu Canto Católico",
    html: layout(
      "Senha alterada",
      `
        <p>Olá, ${nome}.</p>
        <p>A senha da sua conta no Meu Canto Católico foi alterada com sucesso.</p>
        <p style="font-size: 13px; color: #4d4540;">Se você não fez essa alteração, redefina sua senha imediatamente pela página "Esqueci minha senha" e, se possível, entre em contato conosco.</p>
      `,
    ),
  });
}

export async function enviarEmailRedefinicaoSenha({
  para,
  nome,
  linkRedefinicao,
}: {
  para: string;
  nome: string;
  linkRedefinicao: string;
}): Promise<boolean> {
  return enviar({
    para,
    assunto: "Redefinir sua senha — Meu Canto Católico",
    html: layout(
      "Redefinir sua senha",
      `
        <p>Olá, ${nome}.</p>
        <p>Recebemos um pedido para redefinir a senha da sua conta no Meu Canto Católico. Clique no botão abaixo para escolher uma nova senha:</p>
        <p style="text-align: center; margin: 32px 0;">
          <a href="${linkRedefinicao}" style="background: #755b00; color: #fbf9f4; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Redefinir senha
          </a>
        </p>
        <p style="font-size: 13px; color: #4d4540;">Este link expira em 1 hora. Se você não pediu essa redefinição, pode ignorar este e-mail com segurança — sua senha continua a mesma.</p>
      `,
    ),
  });
}

export async function enviarEmailConfirmacaoLiturgia({
  para,
  linkConfirmacao,
}: {
  para: string;
  linkConfirmacao: string;
}): Promise<boolean> {
  return enviar({
    para,
    assunto: "Confirme para receber a liturgia diária — Meu Canto Católico",
    html: layout(
      "Confirme seu e-mail",
      `
        <p>Recebemos um pedido para enviar a liturgia diária (leituras, salmo e Evangelho) para este endereço.</p>
        <p style="text-align: center; margin: 32px 0;">
          <a href="${linkConfirmacao}" style="background: #755b00; color: #fbf9f4; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Confirmar e receber a liturgia
          </a>
        </p>
        <p style="font-size: 13px; color: #4d4540;">Se não foi você, ignore este e-mail: sem a confirmação, nada será enviado e o endereço é descartado.</p>
      `,
    ),
  });
}

export interface EmailLiturgiaParaEnviar {
  para: string;
  assunto: string;
  corpo: string;
  /** Vai no rodapé e nos cabeçalhos List-Unsubscribe (cancelar com um clique no próprio e-mail). */
  linkCancelar: string;
  /** Endpoint que aceita o cancelamento por POST (RFC 8058). */
  linkCancelarUmClique: string;
}

/** Envia até 100 e-mails por chamada (limite do Resend). true = o lote inteiro foi aceito. */
export async function enviarLiturgiaEmLote(emails: EmailLiturgiaParaEnviar[]): Promise<boolean> {
  const resend = getClient();
  if (!resend || !REMETENTE) {
    console.error("[email] RESEND_API_KEY ou RESEND_FROM_EMAIL não configurados.");
    return false;
  }
  if (emails.length === 0) return true;

  try {
    const { error } = await resend.batch.send(
      emails.map((e) => ({
        from: REMETENTE,
        to: e.para,
        subject: e.assunto,
        html: layout(
          "Liturgia de hoje",
          `${e.corpo}
           <p style="font-size: 12px; color: #4d4540; margin-top: 32px;">Você recebe este e-mail porque pediu a liturgia diária. <a href="${e.linkCancelar}" style="color: #755b00;">Cancelar assinatura</a></p>`,
        ),
        headers: {
          "List-Unsubscribe": `<${e.linkCancelarUmClique}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      })),
    );
    if (error) {
      console.error("[email] Falha no envio em lote via Resend:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] Erro no envio em lote:", error);
    return false;
  }
}

/** Aviso para o responsável pelo site (destino em ALERTA_EMAIL). false se não há destino ou o envio falhou. */
export async function enviarEmailAlerta({ assunto, mensagem }: { assunto: string; mensagem: string }): Promise<boolean> {
  const destino = process.env.ALERTA_EMAIL;
  if (!destino) {
    console.error("[email] ALERTA_EMAIL não configurado: alerta não enviado:", assunto);
    return false;
  }
  const texto = mensagem.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return enviar({
    para: destino,
    assunto: `[Meu Canto Católico] ${assunto}`,
    html: layout(assunto, `<p style="white-space: pre-line;">${texto}</p>`),
  });
}

export interface LembreteNovenaParaEnviar {
  para: string;
  assunto: string;
  corpo: string;
  linkCancelar: string;
  linkCancelarUmClique: string;
}

/** Até 100 por chamada (limite do Resend). true = o lote inteiro foi aceito. */
export async function enviarLembretesNovenaEmLote(emails: LembreteNovenaParaEnviar[]): Promise<boolean> {
  const resend = getClient();
  if (!resend || !REMETENTE) {
    console.error("[email] RESEND_API_KEY ou RESEND_FROM_EMAIL não configurados.");
    return false;
  }
  if (emails.length === 0) return true;

  try {
    const { error } = await resend.batch.send(
      emails.map((e) => ({
        from: REMETENTE,
        to: e.para,
        subject: e.assunto,
        html: layout(
          "Lembrete de novena",
          `${e.corpo}
           <p style="font-size: 12px; color: #4d4540; margin-top: 32px;">Você recebe este lembrete porque ativou os avisos de novena na sua conta. <a href="${e.linkCancelar}" style="color: #755b00;">Desativar lembretes</a></p>`,
        ),
        headers: {
          "List-Unsubscribe": `<${e.linkCancelarUmClique}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      })),
    );
    if (error) {
      console.error("[email] Falha no envio de lembretes via Resend:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] Erro no envio de lembretes:", error);
    return false;
  }
}

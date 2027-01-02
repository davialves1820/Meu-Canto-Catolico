import { Metadata } from "next";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { pageMetadata } from "@/lib/shared/pageMetadata";

export const metadata: Metadata = pageMetadata({
  title: "Política de Privacidade",
  description: "Política de privacidade do Meu Canto Católico.",
  path: "/privacidade",
});

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 py-16 md:py-24 px-5 md:px-16">
        <div className="max-w-2xl mx-auto">
          <Breadcrumb items={[{ label: "Política de Privacidade" }]} className="mb-6" />
          <h1 className="font-headline-xl text-primary mb-8">Política de Privacidade</h1>

          <div className="space-y-6 font-body-md text-on-surface-variant leading-relaxed">
            <p>
              Ao criar uma conta no Meu Canto Católico, coletamos apenas o necessário para o funcionamento
              dela: seu nome, e-mail e senha (armazenada de forma criptografada, nunca em texto puro).
              Se você enviar uma foto de perfil, ela fica hospedada em um serviço de armazenamento de
              arquivos (Vercel Blob) e é usada apenas para exibição na sua conta.
            </p>
            <p>
              Se você estiver conectado, guardamos também o seu progresso nas novenas e no Rosário (os
              dias rezados e onde você parou) e as orações, os santos e as novenas que você favoritou, e o plano de leitura da Bíblia que você escolheu (com os capítulos já lidos), para que possa continuar
              em outro aparelho. Como revela a
              sua prática religiosa, é um dado pessoal sensível: usamos apenas para mostrar o progresso a
              você, sem compartilhar com ninguém. Ele é apagado junto com a conta. Sem login, o
              progresso fica só no seu navegador; se você entrar na conta no mesmo aparelho, o que foi
              feito sem login é juntado a ela.
            </p>
            <p>
              Se você pedir para receber a liturgia por e-mail, guardamos apenas o endereço informado e a
              data do último envio, para mandar uma mensagem por dia. Nada é enviado antes de você confirmar
              pelo link que mandamos, e cancelar (por um link em cada mensagem) apaga o endereço. Pedidos não
              confirmados são descartados depois de sete dias. O envio é feito pelo Resend.
            </p>
            <p>
              Se você ativar os lembretes de novena na sua conta, usamos o seu e-mail e a lista de novenas
              favoritas para avisar, um dia antes, que uma delas vai começar, e guardamos quais avisos já
              foram enviados para não repetir. Vem desativado por padrão e pode ser desligado na conta ou
              pelo link em cada e-mail.
            </p>
            <p>
              Para o funcionamento do site, guardamos uma cópia da liturgia de cada dia (é conteúdo público,
              sem dados de ninguém) para que ela continue disponível se a fonte externa sair do ar.
            </p>
            <p>
              O Exame de Consciência não é enviado nem guardado por nós.
            </p>
            <p>
              Se você usar o histórico de oração e as metas, guardamos na sua conta o que você marcar
              como rezado (o tipo, o nome, a data e a hora, e a anotação que você escrever) e as metas
              que criar. São dados pessoais sensíveis: só você os acessa, não são compartilhados com
              ninguém e você pode editá-los ou excluí-los a qualquer momento. Eles são apagados junto
              com a conta. O mesmo vale para o histórico de leitura (os capítulos da Bíblia e do
              Catecismo que você marcar como lidos, com data, hora e anotação) e para as metas de leitura.
            </p>
            <p>
              Não vendemos nem compartilhamos seus dados com terceiros para fins de marketing.
              Usamos um cookie de sessão para manter você conectado — ele é necessário para o login
              funcionar e não é usado para rastreamento entre sites.
            </p>
            <p>
              Para saber quantas pessoas usam o site e como ele se comporta, usamos o Vercel Analytics e o
              Vercel Speed Insights. Eles medem o uso (páginas visitadas) e o desempenho (tempo de carregamento)
              de forma agregada e anônima: não usam cookies, não guardam dados pessoais e não identificam você
              nem acompanham você entre sites. Isso vale também para quem instala o site como aplicativo.
            </p>
            <p>
              Você pode pedir a exclusão da sua conta e dos seus dados a qualquer momento entrando em
              contato com a equipe do site.
            </p>
            <p>
              Podemos atualizar esta política conforme o site evolui — mudanças relevantes serão
              refletidas nesta página.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

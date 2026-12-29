/**
 * Toasts de feedback ("Link copiado", "Adicionado aos favoritos"). Um store de módulo, sem
 * provider nem biblioteca: `toast("Link copiado")` funciona em qualquer lugar do navegador
 * (componentes, hooks, código sem React) e o <ToastHost /> do layout mostra o que chegar.
 */

export type TipoToast = "sucesso" | "info" | "erro";

export interface Toast {
  id: number;
  mensagem: string;
  tipo: TipoToast;
  /** ms até sumir sozinho; 0 = só fecha quando a pessoa dispensar. */
  duracao: number;
}

interface Opcoes {
  tipo?: TipoToast;
  duracao?: number;
}

export const DURACAO_PADRAO = 4_000;
export const DURACAO_ERRO = 6_000;
/** Mais que isso vira poluição: o mais antigo sai para dar lugar ao novo. */
export const MAXIMO_VISIVEIS = 3;

const CHAVE_PENDENTE = "mcc-toast-pendente";

let toasts: readonly Toast[] = [];
let proximoId = 1;
const ouvintes = new Set<() => void>();
const temporizadores = new Map<number, ReturnType<typeof setTimeout>>();
const SEM_TOASTS: readonly Toast[] = [];

function emitir() {
  ouvintes.forEach((o) => o());
}

function agendar(t: Toast) {
  const antigo = temporizadores.get(t.id);
  if (antigo) clearTimeout(antigo);
  if (t.duracao > 0) temporizadores.set(t.id, setTimeout(() => dispensar(t.id), t.duracao));
  else temporizadores.delete(t.id);
}

export function dispensar(id: number): void {
  const timer = temporizadores.get(id);
  if (timer) clearTimeout(timer);
  temporizadores.delete(id);
  if (!toasts.some((t) => t.id === id)) return;
  toasts = toasts.filter((t) => t.id !== id);
  emitir();
}

/** Mostra uma mensagem e devolve o id. A mesma mensagem já na tela só reinicia o tempo, não empilha. */
export function toast(mensagem: string, { tipo = "sucesso", duracao }: Opcoes = {}): number {
  const tempo = duracao ?? (tipo === "erro" ? DURACAO_ERRO : DURACAO_PADRAO);

  const repetido = toasts.find((t) => t.mensagem === mensagem && t.tipo === tipo);
  if (repetido) {
    agendar(repetido);
    return repetido.id;
  }

  const novo: Toast = { id: proximoId++, mensagem, tipo, duracao: tempo };
  const sobra = toasts.length + 1 - MAXIMO_VISIVEIS;
  if (sobra > 0) toasts.slice(0, sobra).forEach((t) => dispensar(t.id));
  toasts = [...toasts, novo];
  agendar(novo);
  emitir();
  return novo.id;
}

toast.erro = (mensagem: string, opcoes: Omit<Opcoes, "tipo"> = {}) => toast(mensagem, { ...opcoes, tipo: "erro" });
toast.info = (mensagem: string, opcoes: Omit<Opcoes, "tipo"> = {}) => toast(mensagem, { ...opcoes, tipo: "info" });

/** Enquanto o mouse ou o foco estão no toast, o tempo para: dá para ler e clicar com calma. */
export function pausar(id: number): void {
  const timer = temporizadores.get(id);
  if (timer) clearTimeout(timer);
  temporizadores.delete(id);
}

export function retomar(id: number): void {
  const t = toasts.find((x) => x.id === id);
  if (t) agendar(t);
}

/** Para ações que recarregam a página (ex.: sair da conta): a mensagem aparece na página seguinte. */
export function toastNaProximaPagina(mensagem: string): void {
  try {
    sessionStorage.setItem(CHAVE_PENDENTE, mensagem);
  } catch {
    // armazenamento indisponível: sem o aviso, o resto continua
  }
}

/** Mostra (uma vez) o toast deixado por `toastNaProximaPagina`. Chamado pelo ToastHost ao montar. */
export function mostrarToastPendente(): void {
  try {
    const mensagem = sessionStorage.getItem(CHAVE_PENDENTE);
    if (!mensagem) return;
    sessionStorage.removeItem(CHAVE_PENDENTE);
    toast(mensagem);
  } catch {
    // ignora
  }
}

export const assinarToasts = (aoMudar: () => void) => {
  ouvintes.add(aoMudar);
  return () => void ouvintes.delete(aoMudar);
};
export const lerToasts = () => toasts;
export const lerToastsNoServidor = () => SEM_TOASTS;

/** Só para os testes: volta ao estado inicial. */
export function reiniciarToasts(): void {
  temporizadores.forEach((t) => clearTimeout(t));
  temporizadores.clear();
  toasts = [];
  proximoId = 1;
  emitir();
}

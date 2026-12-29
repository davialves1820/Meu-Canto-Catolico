import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DURACAO_ERRO,
  DURACAO_PADRAO,
  MAXIMO_VISIVEIS,
  assinarToasts,
  dispensar,
  lerToasts,
  pausar,
  reiniciarToasts,
  retomar,
  toast,
} from "./toast";

beforeEach(() => {
  vi.useFakeTimers();
  reiniciarToasts();
});

afterEach(() => {
  reiniciarToasts();
  vi.useRealTimers();
});

describe("toast", () => {
  it("mostra a mensagem e some sozinho depois do tempo", () => {
    toast("Link copiado");
    expect(lerToasts().map((t) => t.mensagem)).toEqual(["Link copiado"]);
    vi.advanceTimersByTime(DURACAO_PADRAO - 1);
    expect(lerToasts()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(lerToasts()).toHaveLength(0);
  });

  it("erros ficam mais tempo na tela", () => {
    toast.erro("Sem conexão");
    vi.advanceTimersByTime(DURACAO_PADRAO);
    expect(lerToasts()).toHaveLength(1);
    vi.advanceTimersByTime(DURACAO_ERRO - DURACAO_PADRAO);
    expect(lerToasts()).toHaveLength(0);
  });

  it("a mesma mensagem não empilha: só reinicia o tempo", () => {
    toast("Adicionado aos favoritos");
    vi.advanceTimersByTime(3_000);
    toast("Adicionado aos favoritos");
    expect(lerToasts()).toHaveLength(1);
    vi.advanceTimersByTime(3_000);
    expect(lerToasts()).toHaveLength(1);
    vi.advanceTimersByTime(1_000);
    expect(lerToasts()).toHaveLength(0);
  });

  it("mantém no máximo 3 na tela, tirando o mais antigo", () => {
    for (let i = 1; i <= MAXIMO_VISIVEIS + 2; i++) toast(`Mensagem ${i}`);
    const mensagens = lerToasts().map((t) => t.mensagem);
    expect(mensagens).toHaveLength(MAXIMO_VISIVEIS);
    expect(mensagens[0]).toBe("Mensagem 3");
    expect(mensagens.at(-1)).toBe("Mensagem 5");
  });

  it("pode ser dispensado antes da hora", () => {
    const id = toast("Oi");
    dispensar(id);
    expect(lerToasts()).toHaveLength(0);
    vi.advanceTimersByTime(DURACAO_PADRAO * 2); // o temporizador antigo não faz mal
    expect(lerToasts()).toHaveLength(0);
  });

  it("pausar segura o toast (mouse ou foco em cima) e retomar recomeça a contagem", () => {
    const id = toast("Leia com calma");
    pausar(id);
    vi.advanceTimersByTime(DURACAO_PADRAO * 5);
    expect(lerToasts()).toHaveLength(1);
    retomar(id);
    vi.advanceTimersByTime(DURACAO_PADRAO);
    expect(lerToasts()).toHaveLength(0);
  });

  it("duração 0 só fecha quando dispensado", () => {
    const id = toast("Fixo", { duracao: 0 });
    vi.advanceTimersByTime(60_000);
    expect(lerToasts()).toHaveLength(1);
    dispensar(id);
    expect(lerToasts()).toHaveLength(0);
  });

  it("avisa quem assina a cada mudança e para depois de cancelar", () => {
    const ouvinte = vi.fn();
    const cancelar = assinarToasts(ouvinte);
    toast("Um");
    expect(ouvinte).toHaveBeenCalledTimes(1);
    cancelar();
    toast("Dois");
    expect(ouvinte).toHaveBeenCalledTimes(1);
  });

  it("devolve a mesma lista enquanto nada muda (exigência do useSyncExternalStore)", () => {
    toast("Estável");
    expect(lerToasts()).toBe(lerToasts());
  });
});

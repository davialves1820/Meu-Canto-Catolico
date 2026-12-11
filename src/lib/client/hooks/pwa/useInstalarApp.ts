"use client";

import { useCallback, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

// O navegador dispara `beforeinstallprompt` uma vez por carregamento. O evento fica guardado
// aqui (fora do React) para qualquer componente poder oferecer a instalação depois.
let eventoDeInstalacao: BeforeInstallPromptEvent | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((fn) => fn());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    eventoDeInstalacao = e as BeforeInstallPromptEvent;
    avisar();
  });
  window.addEventListener("appinstalled", () => {
    eventoDeInstalacao = null;
    avisar();
  });
}

const assinar = (fn: () => void) => {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
};

const semMudancas = () => () => {};

const jaInstalado = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (window.navigator as { standalone?: boolean }).standalone === true;

const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export function useInstalarApp() {
  const evento = useSyncExternalStore(assinar, () => eventoDeInstalacao, () => null);
  const instalado = useSyncExternalStore(semMudancas, jaInstalado, () => false);
  const ios = useSyncExternalStore(semMudancas, ehIOS, () => false);

  const instalar = useCallback(async () => {
    if (!eventoDeInstalacao) return;
    const atual = eventoDeInstalacao;
    await atual.prompt();
    await atual.userChoice;
    // O evento só vale uma vez; se a pessoa recusou, o navegador dispara outro depois.
    eventoDeInstalacao = null;
    avisar();
  }, []);

  return { instalado, ios, podeInstalar: !!evento && !instalado, instalar };
}

"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowLeft } from "lucide-react";

/**
 * Atalho de volta à página do usuário, para as telas que se abrem a partir dela (histórico,
 * leituras, metas, plano). Com `apenasLogado`, some para quem não tem conta, que não tem perfil.
 */
export function VoltarParaPerfil({ className = "", apenasLogado = false }: { className?: string; apenasLogado?: boolean }) {
  const { status } = useSession();
  if (apenasLogado && status !== "authenticated") return null;

  return (
    <Link
      href="/conta"
      className={`inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary ${className}`}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Voltar ao meu perfil
    </Link>
  );
}

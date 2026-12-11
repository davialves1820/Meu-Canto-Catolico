import type { ReactNode } from "react";

// Diferente do layout, o template é recriado a cada navegação, o que reinicia a animação
// de entrada (só opacidade: sem transform, para não afetar elementos fixos/sticky).
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

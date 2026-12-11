/** Cor de texto (escura ou clara) com bom contraste sobre um fundo "#RRGGBB". */
export function corDoTextoSobre(fundo: string): string {
  const hex = fundo.replace("#", "");
  if (hex.length !== 6) return "#ffffff";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminancia > 0.55 ? "#1b1c19" : "#ffffff";
}

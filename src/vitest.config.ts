import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mesmo alias do tsconfig, para testar módulos que importam "@/...".
    alias: { "@": path.resolve(__dirname) },
  },
});

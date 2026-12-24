import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** Puts the script inside index.html, so the built studio is one file that opens with a double click and no server. */
function oneFile(): Plugin {
  return {
    name: "one-file", enforce: "post",
    generateBundle(_, bundle) {
      const page = Object.values(bundle).find((f) => f.fileName.endsWith(".html"));
      if (!page || page.type !== "asset") return;
      let html = String(page.source);
      for (const f of Object.values(bundle)) {
        if (f.type !== "chunk") continue;
        const code = f.code.replace(/<\/script/g, "<\\/script").replace(/<!--/g, "<\\!--");
        html = html.replace(/<script type="module"[^>]*><\/script>\s*/, "").replace("</body>", () => `<script>${code}</script>\n</body>`);
        delete bundle[f.fileName];
      }
      page.source = html;
    },
  };
}

export default defineConfig({
  plugins: [react(), oneFile()],
  base: "./",
  server: { proxy: { "/api": "http://127.0.0.1:8000" }, fs: { allow: [".."] } },
  build: { outDir: "../studio", emptyOutDir: true, assetsInlineLimit: 100_000, modulePreload: false, rollupOptions: { output: { format: "iife" } } },
});

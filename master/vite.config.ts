import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tantuui from "@tantuui/tokens/vite";
import { resolve } from "node:path";
import {
  MASTER_PORT, TEMPLATES, downloadName, templateDir, templatePath,
} from "../templates.config.ts";
import { zipDirectory } from "../scripts/zip.ts";

const repoRoot = resolve(import.meta.dirname, "..");

// Dev only: build template zips on demand. In production they are written to dist/downloads/.
function devDownloads(): Plugin {
  return {
    name: "dev-template-downloads",
    configureServer(server) {
      server.middlewares.use("/downloads", (req, res, next) => {
        const file = (req.url ?? "").replace(/^\//, "").split("?")[0];
        const t = TEMPLATES.find((x) => downloadName(x) === file);
        if (!t) return next();
        const zip = zipDirectory(resolve(repoRoot, templateDir(t)), `${t.category}-${t.id}`);
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${file}"`);
        res.end(Buffer.from(zip));
      });
    },
  };
}

// Dev only: forward /<category>/<id>/ to that template's own dev server.
const proxy = Object.fromEntries(
  TEMPLATES.map((t) => [
    templatePath(t).replace(/\/$/, ""),
    { target: `http://localhost:${t.port}`, changeOrigin: true, ws: true },
  ]),
);

export default defineConfig({
  plugins: [react(), tantuui(), devDownloads()],
  server: { port: MASTER_PORT, strictPort: true, proxy },
  // Templates are built into dist/<category>/<id>/ first, so don't wipe dist/.
  build: { outDir: "../dist", emptyOutDir: false },
});

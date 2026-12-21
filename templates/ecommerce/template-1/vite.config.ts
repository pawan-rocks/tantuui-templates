import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tantuui from "@tantuui/tokens/vite";

// Standalone config. The master app overrides --base / --port / --outDir via CLI.
// The tantuui plugin injects token CSS, utilities, runtime and component styles into src/main.tsx.
export default defineConfig({
  plugins: [react(), tantuui()],
});

// Builds every template into dist/<category>/<id>/, the master app into dist/,
// and a downloadable zip of each template's source into dist/downloads/.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { TEMPLATES, downloadName, templateDir, templatePath } from "../templates.config.ts";
import { zipDirectory } from "./zip.ts";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");

const npm = (args, env = {}) => {
  const r = spawnSync("npm", args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

rmSync(dist, { recursive: true, force: true });

for (const t of TEMPLATES) {
  if (t.framework === "next") {
    // Static export to <template>/out; the sub-path comes from NEXT_BASE_PATH.
    npm(["run", "build", "-w", templateDir(t)], { NEXT_BASE_PATH: templatePath(t) });
    cpSync(resolve(root, templateDir(t), "out"), resolve(dist, t.category, t.id), { recursive: true });
    continue;
  }
  npm([
    "run", "build", "-w", templateDir(t), "--",
    "--base", templatePath(t),
    "--outDir", resolve(dist, t.category, t.id),
    "--emptyOutDir",
  ]);
}

npm(["run", "build", "-w", "master"]);

mkdirSync(resolve(dist, "downloads"), { recursive: true });
for (const t of TEMPLATES) {
  const zip = zipDirectory(resolve(root, templateDir(t)), `${t.category}-${t.id}`);
  writeFileSync(resolve(dist, "downloads", downloadName(t)), zip);
}

console.log("\nBuilt to dist/ (with dist/downloads/*.zip)");

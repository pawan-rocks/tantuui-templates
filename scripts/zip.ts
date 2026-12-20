// Zips a template folder (without node_modules/dist/lockfile). Uses only erasable TS syntax
// so Node can run it directly and Vite can import it.
import { zipSync } from "fflate";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const EXCLUDE = new Set(["node_modules", "dist", ".next", "out", ".DS_Store", "package-lock.json", ".env.local"]);

export function zipDirectory(dir: string, rootName: string): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  const walk = (current: string) => {
    for (const name of readdirSync(current)) {
      if (EXCLUDE.has(name)) continue;
      const full = join(current, name);
      if (statSync(full).isDirectory()) walk(full);
      else files[`${rootName}/${relative(dir, full).split(sep).join("/")}`] = readFileSync(full);
    }
  };
  walk(dir);
  return zipSync(files);
}

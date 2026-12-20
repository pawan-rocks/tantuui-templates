// Runs the master app and every template in parallel. Node 22.18+/24 imports .ts natively.
import { spawn } from "node:child_process";
import { MASTER_PORT, TEMPLATES, templateDir, templatePath } from "../templates.config.ts";

// detached: each child gets its own process group so stop() also kills the vite grandchildren.
const run = (args, env = {}) => spawn("npm", args, { stdio: "inherit", detached: true, env: { ...process.env, ...env } });

const children = [
  run(["run", "dev", "-w", "master"]),
  ...TEMPLATES.map((t) =>
    t.framework === "next"
      // Next.js has no --base flag: the sub-path comes from NEXT_BASE_PATH (see the template's next.config.ts).
      ? run(["run", "dev", "-w", templateDir(t), "--", "-p", String(t.port)], { NEXT_BASE_PATH: templatePath(t) })
      : run([
          "run", "dev", "-w", templateDir(t), "--",
          "--port", String(t.port), "--strictPort", "--base", templatePath(t),
        ]),
  ),
];

console.log(`\nMaster app: http://localhost:${MASTER_PORT}\n`);

const stop = () => {
  for (const c of children) {
    try { process.kill(-c.pid, "SIGTERM"); } catch { /* already exited */ }
  }
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

# Add a New Template Module: Requirements and Procedure

Use this spec whenever the user asks for a new template (for example `ecommerce/template-1`, `hrms/template-2`). Follow it exactly. Do not change the master app's code to add a template.

## 1. Architecture (fixed rules)

- The repo is an npm workspace: `master/` (catalog app) plus `templates/<category>/<id>/` (one module per template).
- Each template is a **self-contained web app** with its own `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html` and `src/`. It must run on its own after a user downloads its zip and runs `npm install && npm run dev`.
- A template must **never import** from `master/`, `scripts/`, `templates.config.ts`, or another template. Share nothing by relative path outside its own folder.
- Served URL: `/<category>/<id>/` (for example `/hrms/template-1/`). Download URL: `/downloads/<category>-<id>.zip` (generated, do not create by hand).
- The only integration point is one entry in `templates.config.ts`. The master's catalog, dev proxy, production build and zip download are all derived from that list.
- Stack for every template: React + TypeScript + Vite + React Router. Per-template UI libraries (for example TantuUI) go in that template's own `package.json`.

## 2. Naming

- `category`: lowercase slug, used as the first URL segment and folder name (`hrms`, `ecommerce`). Reuse an existing category slug and `categoryName` when the category already exists.
- `id`: `template-<n>`, the next unused number in that category. The URL id stays stable. The display name is separate.
- `name`: short display name, one word where possible (current example: `hrms/template-1` is **Atlas**). Pick a name that is not already used in the registry.
- npm package `name` in the template's `package.json`: `<category>-<id>` (for example `hrms-template-1`). It must be unique across the workspace.
- `port`: unique dev port, next after the highest in `templates.config.ts` (starting at 5201). Never use 5173 or `MASTER_PORT`.

## 3. Procedure

1. **Scaffold the folder** `templates/<category>/<id>/` by copying `templates/hrms/template-1` (excluding `node_modules`, `dist`, `src/` contents beyond the minimum below). Required files:
   - `package.json`: scripts `dev` (`vite`), `build` (`tsc -p tsconfig.json && vite build`), `preview` (`vite preview`), `typecheck` (`tsc -p tsconfig.json`); dependencies `react`, `react-dom`, `react-router-dom`; devDependencies `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`. Set `"private": true`, `"type": "module"` and the unique `name`.
   - `tsconfig.json`: standalone (no `extends`), `"types": ["vite/client"]`, `include: ["src", "vite.config.ts"]`.
   - `vite.config.ts`: only `plugins: [react()]`. Do not hardcode `base`, `port` or `outDir`; the master passes `--base`, `--port` and `--outDir` on the CLI.
   - `index.html`: set a meaningful `<title>`.
   - `src/main.tsx`: `<BrowserRouter basename={import.meta.env.BASE_URL}>` wrapping `<App />`.
   - `src/App.tsx`: the template's routes. Use root-relative `<Link>`/`<NavLink>` paths (`/employees`), because `basename` supplies the prefix. Never hardcode `/<category>/<id>` in links.
   - `README.md`: what the template is, `npm install`, `npm run dev`, `npm run build`.
2. **Register it**: append an entry to `TEMPLATES` in `templates.config.ts`:
   ```ts
   {
     category: "ecommerce",
     categoryName: "E-commerce",
     id: "template-1",
     name: "<Display name>",
     description: "<one-line description>",
     port: 52xx, // unique
   },
   ```
3. **Write a spec** for the template at `.kiro/specs/<category>-<id>/requirements.md` if the user supplied requirements (copy them in, include scope, routes relative to the template base, data source, and a checklist).
4. **Install**: run `npm install` at the repo root so the workspace links the new package.
5. **Verify** (all must pass):
   - `npm run typecheck`
   - `npm run build`: confirm `dist/<category>/<id>/index.html` and `dist/downloads/<category>-<id>.zip` exist.
   - Standalone check: unzip the zip into a temp folder, run `npm install && npm run build` there. It must succeed with no files from outside the zip.
   - Dev check: `npm run dev`, then confirm `/`, `/<category>`, `/<category>/<id>/` and a deep link under it return 200 from the master port. Stop the dev servers afterwards; kill leftover `vite` processes on the ports if any remain.
6. **Report** the URL, download link, display name and any assumptions.

## 4. Removing a template

Delete `templates/<category>/<id>/`, delete its entry in `templates.config.ts`, run `npm install`, delete `dist/`. Ask the user before deleting anything that is not a template folder.

## 5. Acceptance criteria

- The new template appears in the master catalog under its category with working **Open** and **Download code** buttons.
- The template opens at `/<category>/<id>/`, deep links work in dev, and the built output works under that base path.
- The downloaded zip contains the template source (no `node_modules`, `dist` or lockfile) and runs standalone.
- No file outside `templates/<category>/<id>/`, `templates.config.ts`, `package-lock.json` and `.kiro/specs/` was changed.
- No backend, API client or authentication was added unless the user asked for it.

## 6. Known limits

- Production hosting needs a per-app fallback: `/<category>/<id>/*` serves `/<category>/<id>/index.html`; all other paths serve `/index.html`.
- Template ports in `templates.config.ts` are for dev only.

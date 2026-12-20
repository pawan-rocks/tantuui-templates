# UI Templates (master app + template modules)

One master app serves many self-contained template modules and lets users download any template's source.

```
master/                      catalog UI at /<category> (/ redirects to the first category)
templates/<category>/<id>/   one template = its own package.json, vite config, src (runs standalone)
templates.config.ts          registry: add every template here
scripts/                     dev.mjs, build.mjs, zip.ts
.kiro/specs/                 requirements per template
```

URLs: `/` redirects to the first category, e.g. `/hrms` → `/hrms/template-1/` (the template app). Download: `/downloads/hrms-template-1.zip`.

## Commands

```
npm install
npm run dev        # master on http://localhost:5180, templates on 5201+ (proxied through master)
npm run build      # dist/: master, dist/<category>/<id>/ per template, dist/downloads/*.zip
npm run preview    # serve dist/ (root fallback only, so deep links inside a template need the per-app fallback under Deploy)
npm run typecheck
```

## Add a template

1. Copy `templates/hrms/template-1` to `templates/<category>/<id>`; rename `name` in its `package.json`.
2. Add an entry (with a unique dev `port`) to `templates.config.ts`.

Each template uses `BrowserRouter basename={import.meta.env.BASE_URL}`. The master passes `--base`, `--port` and `--outDir` on the CLI, so a template needs no knowledge of the master and runs by itself after download (`npm install && npm run dev`).

## Deploy

Serve `dist/` from your domain (e.g. ui.pawan.dev). The server must fall back to the nearest app's `index.html` for unknown paths: `/hrms/template-1/*` → `/hrms/template-1/index.html`, and everything else → `/index.html`.

---
inclusion: fileMatch
fileMatchPattern: "templates.config.ts"
---

# Adding a new template: alert the user

Whenever a template is added or removed (a new folder under `templates/<category>/<id>/`, or an entry added to `templates.config.ts`), **tell the user in your final message** that the CloudFront Function for `ui.pawanwebtech.dev` must be updated by hand. The repo cannot update it, and the new template's deep links and page refreshes return `AccessDenied` until it is.

## What to tell the user

1. Open AWS, then CloudFront, then Functions, then the function attached to the distribution.
2. Add the template's URL prefix (`/<category>/<id>`) to the `sites["ui.pawanwebtech.dev"]` block:
   - **Vite / React Router app** (`framework` omitted or `"vite"`): add to `spaApps`. Every non-file URL under the prefix is served by that app's `index.html`.
   - **Next.js static export** (`framework: "next"`): add to `staticApps`. Each page is `<path>/index.html`, which is the function's default rule.
3. Save, then **Publish** the function, wait for the distribution to deploy, then invalidate `/*`.
4. Refresh a deep link of the new template to test it (for example `/<category>/<id>/some-page`).

If the new template uses a **new category** (a new `/<category>` catalog page), no function change is needed for the catalog route. The fallback already serves `/index.html`.

## Also check when adding a template

- `templates.config.ts`: unique `port`, a `stack` list (shown as tags on the catalog card), and `framework: "next"` for Next.js.
- `.github/workflows/deploy.yml`, "Verify build output" step: add a `test -f dist/<category>/<id>/index.html` line.
- Next.js templates must export statically with `trailingSlash: true` and read `NEXT_BASE_PATH` in `next.config.ts`, like `templates/azure/template-1`.
- Vite templates must use `BrowserRouter basename={import.meta.env.BASE_URL}`, like `templates/hrms/template-1`.
- Absolute asset URLs in the template (logos, images) must include the base path.

## Current function reference (`ui.pawanwebtech.dev`)

```js
var sites = {
  "ui.pawanwebtech.dev": {
    spaApps: ["/hrms/template-1"],      // Vite SPAs
    fallback: "/index.html",            // master catalog routes
    staticApps: ["/azure/template-1"]   // Next.js static exports
  }
};
```

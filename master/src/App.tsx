import { useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { Button, Chip, Input, Pill, Text } from "@tantuui/react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { TEMPLATES, downloadName, templatePath, type TemplateEntry } from "../../templates.config.ts";

const MAIN_SITE = "https://tantuui.com";
/** The catalog is a single page at "/". */
const HOME = "/";
const categories = [...new Map(TEMPLATES.map((t) => [t.category, t.categoryName])).entries()].map(
  ([id, name]) => ({ id, name, list: TEMPLATES.filter((t) => t.category === id) }),
);

/** Cards per page. Pagination only appears when the filtered list is longer than this. */
const PAGE_SIZE = 6;
/** Grouped by category, in the order categories first appear in the config. Within a category the config order is kept. */
const GROUPED = categories.flatMap((c) => c.list);

const matchesQuery = (t: TemplateEntry, q: string) =>
  `${t.name} ${t.categoryName} ${t.stack.join(" ")}`.toLowerCase().includes(q);

/** Always returns to the main site, tantuui.com. */
function BackButton() {
  return (
    <Button intent="primary" size="md" className="back-link" leadingIcon={<span aria-hidden="true">←</span>} onClick={() => window.location.assign(MAIN_SITE)}>
      Back to TantuUI
    </Button>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to={HOME} className="brand"><img src="/tantuui-logo.png" alt="" width={32} height={32} className="brand__logo" /><Text as="span" weight="bold">TantuUI - UI Template</Text></Link>
          <a href={MAIN_SITE} className="site-header__link">tantuui.com</a>
        </div>
      </header>
      <main className="page"><div className="page__inner">{children}</div></main>
      <BackButton />
    </>
  );
}

function PageTitle({ title, lead, eyebrow = "Templates" }: { title: string; lead: string; eyebrow?: string }) {
  return (
    <header className="page-title">
      <Text as="span" size="xs" weight="semibold" color="tertiary" className="page-title__eyebrow">{eyebrow}</Text>
      <Text as="h1" size="3xl" weight="bold" className="page-title__h1">{title}</Text>
      <Text as="p" color="secondary" className="page-title__lead">{lead}</Text>
    </header>
  );
}

/** Screenshot of the template's main page (public/thumbnails/<category>-<id>.png) in a browser frame. */
function Thumbnail({ t }: { t: TemplateEntry }) {
  return (
    <div className="thumb">
      <div className="thumb__chrome" aria-hidden="true"><i /><i /><i /><span>{`tantuui.com${templatePath(t)}`}</span></div>
      <div className="thumb__view">
        <img src={`/thumbnails/${t.category}-${t.id}.png`} alt={`${t.name} preview`} width={1440} height={810} loading="lazy" className="thumb__img" />
      </div>
    </div>
  );
}

type Intent = NonNullable<ComponentProps<typeof Pill>["intent"]>;

/** Known libraries, matched on the label without its version ("React 19" -> "react"). */
const STACK_INTENTS: Record<string, Intent> = {
  react: "info",
  typescript: "primary",
  vite: "warning",
  "react router": "rose",
  "next.js": "black",
  tantuui: "indigo",
  "tantuui calendar": "teal",
  highcharts: "orange",
  "tantuui token (design system)":"mint",
  "tantuui react":"success"

};
/** Any other label gets a stable color picked from its text, so new libraries still get one. */
const FALLBACK_INTENTS: Intent[] = ["secondary", "tertiary", "danger"];

function stackIntent(label: string): Intent {
  const key = label.toLowerCase().replace(/\s+v?\d+(\.\d+)*$/, "").trim();
  const known = STACK_INTENTS[key];
  if (known) return known;
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK_INTENTS[hash % FALLBACK_INTENTS.length];
}

function TemplateCard({ t }: { t: TemplateEntry }) {
  return (
    <article className="tcard">
      <a href={templatePath(t)} className="tcard__media" aria-label={`Open ${t.name}`} tabIndex={-1}>
        <Thumbnail t={t} />
        <span className="tcard__badge"><Pill label={t.categoryName} variant="solid" intent="primary" size="sm" /></span>
        <span className="tcard__peek">Open live preview →</span>
      </a>
      <div className="tcard__body">
        <Text as="h2" size="xl" weight="bold" className="tcard__name">{t.name}</Text>
        <Text as="p" size="sm" color="secondary" className="tcard__desc">{t.description}</Text>
        <ul className="tcard__stack" aria-label="Built with">
          {t.stack.map((lib) => <li key={lib}><Pill label={lib} variant="subtle" intent={stackIntent(lib)} size="sm" /></li>)}
        </ul>
      </div>
      {/* Each template is a separate app, so Open is a full page load. The zip is served with an attachment header, so the page stays put. */}
      <div className="tcard__actions">
        <Button intent="primary" size="md" onClick={() => window.location.assign(templatePath(t))}>Open template</Button>
        <Button variant="outline" intent="default" size="md" onClick={() => window.location.assign(`/downloads/${downloadName(t)}`)}>Download code</Button>
      </div>
    </article>
  );
}

const libraryCount = new Set(TEMPLATES.flatMap((t) => t.stack)).size;
const STATS = [
  { value: TEMPLATES.length, label: TEMPLATES.length === 1 ? "Template" : "Templates" },
  { value: categories.length, label: categories.length === 1 ? "Category" : "Categories" },
  { value: libraryCount, label: "Libraries and tools" },
];

/** Page numbers to show, with null for a gap: 1 … 4 5 6 … 12. */
function pageItems(page: number, count: number): (number | null)[] {
  const keep = new Set([1, count, page - 1, page, page + 1]);
  const nums = [...keep].filter((n) => n >= 1 && n <= count).sort((x, y) => x - y);
  return nums.flatMap((n, i) => (i > 0 && n - nums[i - 1] > 1 ? [null, n] : [n]));
}

function Pagination({ page, count, onChange }: { page: number; count: number; onChange: (p: number) => void }) {
  return (
    <nav className="pager" aria-label="Templates pagination">
      <Button variant="outline" intent="default" size="sm" disabled={page === 1} leadingIcon={<span aria-hidden="true">←</span>} onClick={() => onChange(page - 1)}>Previous</Button>
      <ul className="pager__pages">
        {pageItems(page, count).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null
              ? <span className="pager__gap" aria-hidden="true">…</span>
              : <Button variant={n === page ? "solid" : "outline"} intent={n === page ? "primary" : "default"} size="sm" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={() => onChange(n)}>{n}</Button>}
          </li>
        ))}
      </ul>
      <Button variant="outline" intent="default" size="sm" disabled={page === count} trailingIcon={<span aria-hidden="true">→</span>} onClick={() => onChange(page + 1)}>Next</Button>
    </nav>
  );
}

/** Hero plus the filterable, paginated list of templates. */
function Catalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => GROUPED.filter((t) => (category === "all" || t.category === category) && (!q || matchesQuery(t, q))),
    [category, q],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const filtering = q !== "" || category !== "all";

  const goTo = (p: number) => {
    setPage(p);
    document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
  };
  const clear = () => { setQuery(""); setCategory("all"); setPage(1); };

  return (
    <Shell>
      <section className="hero">
        <Pill label="UI templates" variant="subtle" intent="primary" size="md" />
        <Text as="h1" className="hero__h1">Ship your next app from a <span className="hero__accent">ready-made template</span></Text>
        <Text as="p" color="secondary" className="hero__lead">
          Production-ready dashboards built with the TantuUI design system. Preview each one live, then download the full source and make it yours.
        </Text>
        <div className="hero__actions">
          <Button intent="primary" size="lg" className="hero__cta" trailingIcon={<span aria-hidden="true">↓</span>} onClick={() => document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" })}>
            Browse templates
          </Button>
        </div>
        <dl className="hero__stats">
          {STATS.map((x) => (
            <div key={x.label} className="hero__stat"><dt>{x.label}</dt><dd>{x.value}</dd></div>
          ))}
        </dl>
      </section>

      <section id="templates" className="catalog" aria-labelledby="catalog-title">
        <div className="catalog__head">
          <Text as="h2" size="2xl" weight="bold" id="catalog-title" className="catalog__title">All templates</Text>
        </div>

        <div className="toolbar" role="search">
          <div className="toolbar__search">
            <Input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              onClear={() => { setQuery(""); setPage(1); }}
              clearable
              placeholder="Search by name, category or library"
              aria-label="Search templates"
              variant="soft"
              size="lg"
              leadingIcon={<span aria-hidden="true" className="tui-text-3xl">⌕</span>}
            />
          </div>
          <div className="toolbar__filters" role="group" aria-label="Filter by category">
            <Chip label="All" variant={category === "all" ? "filled" : "outlined"} isSelected={category === "all"} intent="primary" size="md" borderRadius="full"
              trailingIcon={<span className="count">{TEMPLATES.length}</span>} onClick={() => { setCategory("all"); setPage(1); }} />
            {categories.map((c) => (
              <Chip key={c.id} label={c.name} variant={category === c.id ? "filled" : "outlined"} isSelected={category === c.id} intent="primary" size="md" borderRadius="full"
                trailingIcon={<span className="count">{c.list.length}</span>} onClick={() => { setCategory(c.id); setPage(1); }} />
            ))}
          </div>
        </div>

        <p className="summary" aria-live="polite">
          {filtered.length === 0
            ? "No templates found."
            : `Showing ${start + 1}–${start + visible.length} of ${filtered.length} ${filtered.length === 1 ? "template" : "templates"}`}
          {filtering && filtered.length > 0 && <button type="button" className="summary__clear" onClick={clear}>Clear filters</button>}
        </p>

        {visible.length > 0 ? (
          <div className="grid">
            {visible.map((t) => <TemplateCard key={`${t.category}/${t.id}`} t={t} />)}
          </div>
        ) : (
          <div className="empty">
            <Text as="h3" size="lg" weight="semibold" className="empty__title">No templates match your search</Text>
            <Text as="p" color="secondary" className="empty__lead">Try a different name or category.</Text>
            <Button intent="primary" size="md" onClick={clear}>Clear filters</Button>
          </div>
        )}

        {pageCount > 1 && <Pagination page={current} count={pageCount} onChange={goTo} />}
      </section>
    </Shell>
  );
}

function NotFound() {
  return (
    <Shell>
      <PageTitle eyebrow="404" title="Not found" lead="That page does not exist." />
      <Link to={HOME}><Button variant="outline" intent="default">Back to templates</Button></Link>
    </Shell>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Catalog />} />
      {/* Templates link back to /<category>; that now lands on the single catalog page. */}
      {categories.map((c) => <Route key={c.id} path={`/${c.id}`} element={<Navigate to={HOME} replace />} />)}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

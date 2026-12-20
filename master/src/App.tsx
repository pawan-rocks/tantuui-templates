import { useState, type ReactNode } from "react";
import { Button, Input, Pill, Text } from "@tantuui/react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { TEMPLATES, downloadName, templatePath, type TemplateEntry } from "../../templates.config.ts";

/** There is no separate home page: "/" opens the first category. */
const HOME = `/${TEMPLATES[0]?.category ?? ""}`;
const categories = [...new Map(TEMPLATES.map((t) => [t.category, t.categoryName])).entries()].map(
  ([id, name]) => ({ id, name, count: TEMPLATES.filter((t) => t.category === id).length }),
);

const matches = (t: TemplateEntry, q: string) => `${t.name} ${t.description} ${t.categoryName}`.toLowerCase().includes(q);

function NavGroup({ id, name, query }: { id: string; name: string; query: string }) {
  const { pathname } = useLocation();
  const onCategory = pathname === `/${id}`;
  const [open, setOpen] = useState(true);
  const searching = query !== "";
  const items = TEMPLATES.filter((t) => t.category === id && (!searching || matches(t, query)));
  if (searching && items.length === 0) return null;
  const expanded = open || searching;
  return (
    <li className="side__group">
      <button type="button" className={`side__toggle ${onCategory ? "is-active" : ""}`} aria-expanded={expanded} aria-controls={`nav-${id}`} onClick={() => setOpen((o) => !o)}>
        <span className="side__chevron" aria-hidden="true">›</span>
        <span className="side__toggle-label">{name}</span>
        <Pill label={String(items.length)} variant="subtle" intent="default" size="sm" />
      </button>
      {expanded && (
        <ul id={`nav-${id}`} className="side__list">
          {!searching && <li><NavLink to={`/${id}`} end className="side__link">All {name} templates</NavLink></li>}
          {items.map((t) => (
            // Plain anchor: each template is a separate app, so this is a full page load.
            <li key={t.id}><a href={templatePath(t)} className="side__link">{t.name}</a></li>
          ))}
        </ul>
      )}
    </li>
  );
}

function SideNav() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const found = TEMPLATES.some((t) => matches(t, query));
  return (
    <nav className="side" aria-label="Templates">
      <Input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search templates"
        aria-label="Search templates"
        variant="soft"
        size="md"
      />
      <ul className="side__section">
        <li><Text as="span" size="xs" weight="semibold" color="tertiary" className="side__heading">Templates</Text></li>
        {categories.map((c) => <NavGroup key={c.id} id={c.id} name={c.name} query={query} />)}
        {query && !found && <li><Text as="p" size="sm" color="secondary" className="side__empty">No templates match "{q.trim()}".</Text></li>}
      </ul>
    </nav>
  );
}

const MAIN_SITE = "https://tantuui.com";
const cameFromMainSite = () => {
  try { return new URL(document.referrer).origin === MAIN_SITE; } catch { return false; }
};

/**
 * Goes to the previous in-app page. On the first page of a visit, returns to tantuui.com
 * if the visitor came from there, otherwise to the first category.
 */
function BackButton() {
  const { pathname, key } = useLocation();
  const navigate = useNavigate();
  if (pathname === "/") return null;
  return (
    <Button variant="outline" intent="default" size="sm" onClick={() => {
      if (key !== "default") navigate(-1);
      else if (cameFromMainSite()) window.location.href = MAIN_SITE;
      else navigate(HOME);
    }}>← Back</Button>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <BackButton />
          <Link to={HOME} className="brand"><img src="/tantuui-logo.png" alt="" width={32} height={32} className="brand__logo" /><Text as="span" weight="bold">TantuUI - UI Template</Text></Link>
        </div>
      </header>
      <div className="layout">
        <SideNav />
        <main className="page"><div className="page__inner">{children}</div></main>
      </div>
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

/** Wireframe preview of a template layout. Pure markup, no images to maintain. */
function Thumbnail({ kind }: { kind: "dashboard" | "board" }) {
  return (
    <div className="thumb" aria-hidden="true">
      <div className="thumb__window">
        <div className="thumb__bar"><i /><i /><i /></div>
        <div className="thumb__app">
          <div className="thumb__side"><b /><span /><span /><span /><span /></div>
          <div className="thumb__main">
            <div className="thumb__top"><span /><em /></div>
            {kind === "dashboard" ? (
              <>
                <div className="thumb__stats"><i /><i /><i /><i /></div>
                <div className="thumb__rows"><span /><span /><span /><span /></div>
              </>
            ) : (
              <div className="thumb__cols">
                {[3, 2, 3].map((n, i) => <div key={i}><b />{Array.from({ length: n }, (_, j) => <i key={j} />)}</div>)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplateCard({ t }: { t: TemplateEntry }) {
  return (
    <article className="tcard">
      <Thumbnail kind={t.framework === "next" ? "board" : "dashboard"} />
      <div className="tcard__body">
        <div className="tcard__head">
          <Text as="h2" size="lg" weight="semibold" className="tcard__title">{t.name}</Text>
        </div>
        <Text as="p" size="sm" color="secondary" className="tcard__desc">{t.description}</Text>
        <ul className="tcard__stack" aria-label="Built with">
          {t.stack.map((lib) => <li key={lib}><Pill label={lib} variant="subtle" intent="default" size="sm" /></li>)}
        </ul>
      </div>
      {/* Each template is a separate app, so Open is a full page load. The zip is served with an attachment header, so the page stays put. */}
      <div className="tcard__actions">
        <Button intent="primary" size="md" onClick={() => window.location.assign(templatePath(t))}>Open</Button>
        <Button variant="outline" intent="default" size="md" onClick={() => window.location.assign(`/downloads/${downloadName(t)}`)}>Download code</Button>
      </div>
    </article>
  );
}

function Category() {
  const { category } = useParams();
  const list = TEMPLATES.filter((t) => t.category === category);
  if (list.length === 0) return <NotFound />;
  return (
    <Shell>
      <PageTitle title={list[0].categoryName} lead={`${list.length} ${list.length === 1 ? "template" : "templates"} in this category.`} />
      <div className="grid">
        {list.map((t) => <TemplateCard key={t.id} t={t} />)}
      </div>
    </Shell>
  );
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <Shell>
      <PageTitle eyebrow="404" title="Not found" lead="That page does not exist." />
      <Button variant="outline" intent="default" onClick={() => navigate(HOME)}>Back to templates</Button>
    </Shell>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={HOME} replace />} />
      <Route path="/:category" element={<Category />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Text } from "@tantuui/react";
import { Icon } from "./Icon";

export interface Crumb { label: string; to?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <span key={`${c.label}-${i}`} className="breadcrumbs__item">
            {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span aria-current={last ? "page" : undefined}>{c.label}</span>}
            {!last && <Icon name="chevronRight" size={14} />}
          </span>
        );
      })}
    </nav>
  );
}

export function PageHeader({ title, description, crumbs, actions }: { title: ReactNode; description?: ReactNode; crumbs?: Crumb[]; actions?: ReactNode }) {
  return (
    <header className="page-header">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="page-header__row">
        <div>
          <Text as="h1" size="2xl" weight="bold">{title}</Text>
          {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
    </header>
  );
}

export function SectionTitle({ title, to, linkLabel = "View all" }: { title: ReactNode; to?: string; linkLabel?: string }) {
  return (
    <div className="section-title">
      <Text as="h2" size="xl" weight="bold">{title}</Text>
      {to && <Link to={to} className="section-title__link">{linkLabel}</Link>}
    </div>
  );
}

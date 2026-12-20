import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Text } from "@tantuui/react";
import { Icon } from "./Icon";

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <span key={`${c.label}-${i}`} className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap">
            {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span aria-current={last ? "page" : undefined}>{c.label}</span>}
            {!last && <Icon name="chevronRight" size={14} />}
          </span>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  title, description, breadcrumbs, actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
}) {
  return (
    <header className="tui-flex tui-flex-wrap tui-items-end tui-justify-between tui-gap-4">
      <div className="tui-flex tui-flex-col tui-gap-1 tui-min-w-0">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <Text as="h1" size="2xl" weight="bold">{title}</Text>
        {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
      </div>
      {actions && <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-2">{actions}</div>}
    </header>
  );
}

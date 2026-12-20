import type { CSSProperties, ReactNode } from "react";
import { Text } from "@tantuui/react";

/** Titled group of form fields in a card. */
export function FormSection({
  title, description, columns = 2, children,
}: {
  title: string;
  description?: string;
  columns?: 1 | 2;
  children: ReactNode;
}) {
  return (
    <section className="card">
      <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4">
        <div className="tui-flex tui-flex-col">
          <Text as="h2" size="md" weight="semibold">{title}</Text>
          {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
        </div>
      </div>
      <div className="tui-p-5">
        <div className={`tui-grid tui-grid-cols-1 md:tui-grid-cols-2 tui-gap-4 ${columns === 1 ? "tui-grid tui-grid-cols-1 tui-gap-4" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return <div className="banner" role="note">{children}</div>;
}

export function KeyValues({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="kv">
      {items.map((i) => (
        <div key={i.label} className="kv__row">
          <dt>{i.label}</dt>
          <dd>{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProgressBar({ value, tone }: { value: number; tone?: "success" | "warning" | "danger" }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={`${v}% complete`}>
      <div className={`progress__bar ${tone ? `progress__bar--${tone}` : ""}`} style={{ "--value": v } as CSSProperties} />
    </div>
  );
}

import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { discountPct, inr, type Product, type Tone } from "../data/catalog";
import { Icon } from "./Icon";

export function Art({ emoji, tone, size = "md" }: { emoji: string; tone: Tone; size?: "sm" | "md" | "lg" }) {
  return <div className={`art art--${size}`} data-tone={tone} role="img" aria-label="Product image"><span aria-hidden="true">{emoji}</span></div>;
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="rating" aria-label={`Rated ${value} out of 5`}>
      <Icon name="star" size={14} filled />
      <strong>{value.toFixed(1)}</strong>
      {count !== undefined && <span className="rating__count">({count})</span>}
    </span>
  );
}

export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <span className={`price${large ? " price--lg" : ""}`}>
      <strong>{inr(product.price)}</strong>
      <s>{inr(product.mrp)}</s>
      <span className="price__off">-{discountPct(product)}%</span>
    </span>
  );
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        {items.map((it, i) => (
          <li key={it.label}>
            {it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
            {i < items.length - 1 && <Icon name="chevronRight" size={12} />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function QtyStepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <Button variant="plain" size="xs" iconOnly aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} leadingIcon={<Icon name="minus" size={14} />} />
      <output aria-live="polite">{value}</output>
      <Button variant="plain" size="xs" iconOnly aria-label="Increase quantity" disabled={value >= 10} onClick={() => onChange(value + 1)} leadingIcon={<Icon name="plus" size={14} />} />
    </div>
  );
}

export function Swatch({ tone, label, selected, onClick }: { tone: Tone; label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`swatch${selected ? " is-selected" : ""}`} style={{ "--swatch": `var(--tui-color-${tone}-400)` } as React.CSSProperties} aria-label={label} aria-pressed={selected} title={label} onClick={onClick} />
  );
}

export function SectionHead({ title, to, linkLabel = "View all" }: { title: string; to?: string; linkLabel?: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {to && <Link to={to}>{linkLabel} <Icon name="chevronRight" size={14} /></Link>}
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  return <div className="toast" role="status" aria-live="polite" hidden={!message}>{message && <><Icon name="check" size={16} />{message}</>}</div>;
}

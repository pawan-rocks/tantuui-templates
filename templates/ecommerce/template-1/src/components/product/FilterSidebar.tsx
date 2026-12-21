import { Button, Checkbox, Switch, Text } from "@tantuui/react";
import { categories } from "../../data/categories";
import { products } from "../../data/products";
import { activeFilterCount, emptyFilters, PRICE_CEILING, type Filters } from "../../hooks/catalog";
import { formatPrice } from "../../hooks/format";

const brands = [...new Set(products.map((p) => p.brand))].sort();
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function FilterSidebar({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const count = activeFilterCount(filters);
  return (
    <div className="filters">
      <div className="filters__head">
        <Text as="h2" size="md" weight="bold">Filters</Text>
        <Button variant="plain" size="xs" disabled={count === 0} onClick={() => onChange(emptyFilters)}>Clear all{count ? ` (${count})` : ""}</Button>
      </div>

      <details className="filters__group" open>
        <summary>Category</summary>
        <div className="filters__list">
        {categories.map((c) => (
          <Checkbox key={c.id} size="sm" label={c.name} checked={filters.categories.includes(c.id)} onChange={() => onChange({ ...filters, categories: toggle(filters.categories, c.id) })} />
        ))}
        </div>
      </details>

      <details className="filters__group" open>
        <summary>Brand</summary>
        <div className="filters__list">
        {brands.map((b) => (
          <Checkbox key={b} size="sm" label={b} checked={filters.brands.includes(b)} onChange={() => onChange({ ...filters, brands: toggle(filters.brands, b) })} />
        ))}
        </div>
      </details>

      <details className="filters__group" open>
        <summary>Price</summary>
        <div className="filters__list">
        <label htmlFor="price-range" className="filters__legend">Max price: <strong>{formatPrice(filters.maxPrice)}</strong></label>
        <input id="price-range" className="range" type="range" min={500} max={PRICE_CEILING} step={250} value={filters.maxPrice} onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })} />
        </div>
      </details>

      <details className="filters__group" open>
        <summary>Customer rating</summary>
        <div className="filters__list">
        {[4, 3, 0].map((r) => (
          <label key={r} className="filters__radio">
            <input type="radio" name="rating" checked={filters.minRating === r} onChange={() => onChange({ ...filters, minRating: r })} />
            <span>{r === 0 ? "Any rating" : `${r}★ & above`}</span>
          </label>
        ))}
        </div>
      </details>

      <Switch size="sm" label="Deals only" checked={filters.dealsOnly} onChange={(v) => onChange({ ...filters, dealsOnly: v })} />
    </div>
  );
}

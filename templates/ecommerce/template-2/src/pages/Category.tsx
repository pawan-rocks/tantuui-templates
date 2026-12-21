import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button, Checkbox, Select } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumb, Swatch } from "../components/ui";
import { categoryBySlug, discountPct, inr, products, type Tone } from "../data/catalog";

type Sort = "popular" | "low" | "high" | "rating" | "new";
const PAGE_SIZE = 8;
const MAX_PRICE = 4000;
const SIZES = ["XS", "S", "M", "L", "XL"];
const COLORS: { name: string; tone: Tone }[] = [
  { name: "Lavender", tone: "brand-primary" }, { name: "Blush", tone: "brand-pink" }, { name: "Denim", tone: "info" },
  { name: "Teal", tone: "teal" }, { name: "Rose", tone: "rose" }, { name: "Sand", tone: "warning" },
];
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function CategoryPage() {
  const { slug = "all" } = useParams();
  const [params] = useSearchParams();
  const category = categoryBySlug(slug);
  const query = (params.get("q") ?? "").toLowerCase();
  const saleOnly = params.get("sale") === "1";
  const newOnly = params.get("new") === "1";

  const [subs, setSubs] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("popular");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Reset paging and sub filters whenever the category changes (state adjusted during render, no effect needed).
  const [lastSlug, setLastSlug] = useState(slug);
  if (lastSlug !== slug) { setLastSlug(slug); setSubs([]); setPage(1); }

  const filtered = useMemo(() => {
    const list = products.filter((p) =>
      (slug === "all" || p.category === slug) &&
      (!query || `${p.name} ${p.brand} ${p.sub}`.toLowerCase().includes(query)) &&
      (!saleOnly || discountPct(p) >= 25) &&
      (!newOnly || p.isNew) &&
      (subs.length === 0 || subs.includes(p.sub)) &&
      p.price <= maxPrice &&
      (sizes.length === 0 || p.sizes.some((s) => sizes.includes(s))) &&
      (colors.length === 0 || p.colors.some((c) => colors.includes(c.name))));
    const sorted = [...list];
    if (sort === "low") sorted.sort((a, b) => a.price - b.price);
    if (sort === "high") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "new") sorted.sort((a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false));
    if (sort === "popular") sorted.sort((a, b) => b.reviews - a.reviews);
    return sorted;
  }, [slug, query, saleOnly, newOnly, subs, maxPrice, sizes, colors, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const subOptions = category ? category.subs : [...new Set(products.map((p) => p.sub))];
  const title = query ? `Results for “${params.get("q")}”` : saleOnly ? "Sale" : newOnly ? "New Arrivals" : category ? `${category.name}'s Collection` : "All Products";
  const reset = () => { setSubs([]); setMaxPrice(MAX_PRICE); setSizes([]); setColors([]); setPage(1); };
  const edit = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setPage(1); };

  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: category?.name ?? "All Products" }]} />
      <div className="listing">
        <aside className={`filters${filtersOpen ? " is-open" : ""}`} aria-label="Filters">
          <div className="filters__head">
            <h2>Filters</h2>
            <Button variant="plain" size="xs" onClick={reset}>Clear all</Button>
            <Button className="filters__close" variant="plain" size="sm" iconOnly aria-label="Close filters" onClick={() => setFiltersOpen(false)} leadingIcon={<Icon name="close" size={20} />} />
          </div>
          <fieldset className="filters__group">
            <legend>Category</legend>
            {subOptions.map((s) => <Checkbox key={s} size="sm" label={s} checked={subs.includes(s)} onChange={() => edit(setSubs)(toggle(subs, s))} />)}
          </fieldset>
          <div className="filters__group">
            <label htmlFor="price-range" className="filters__label">Price range</label>
            <input id="price-range" className="range" type="range" min={500} max={MAX_PRICE} step={100} value={maxPrice} onChange={(e) => edit(setMaxPrice)(Number(e.target.value))} />
            <div className="filters__range"><span>{inr(500)}</span><span>{inr(maxPrice)}</span></div>
          </div>
          <fieldset className="filters__group">
            <legend>Size</legend>
            <div className="size-row">
              {SIZES.map((s) => <button key={s} type="button" className={`size${sizes.includes(s) ? " is-selected" : ""}`} aria-pressed={sizes.includes(s)} onClick={() => edit(setSizes)(toggle(sizes, s))}>{s}</button>)}
            </div>
          </fieldset>
          <fieldset className="filters__group">
            <legend>Color</legend>
            <div className="swatch-row">
              {COLORS.map((c) => <Swatch key={c.name} tone={c.tone} label={c.name} selected={colors.includes(c.name)} onClick={() => edit(setColors)(toggle(colors, c.name))} />)}
            </div>
          </fieldset>
          <Button className="filters__apply" intent="primary" fullWidth onClick={() => setFiltersOpen(false)}>Show {filtered.length} results</Button>
        </aside>

        <section className="listing__main">
          <div className="listing__bar">
            <div><h1>{title}</h1><p className="muted">{filtered.length} {filtered.length === 1 ? "item" : "items"}</p></div>
            <div className="listing__tools">
              <Button className="listing__filter-btn" variant="outline" size="sm" onClick={() => setFiltersOpen(true)} leadingIcon={<Icon name="filter" size={16} />}>Filter</Button>
              <Select size="sm" aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="popular">Sort: Popular</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="new">New First</option>
              </Select>
            </div>
          </div>
          {shown.length === 0 ? (
            <div className="empty"><Icon name="search" size={40} /><h2>No products match</h2><p>Try removing a filter or searching for something else.</p><Button intent="primary" onClick={reset}>Clear filters</Button></div>
          ) : (
            <div className="grid grid--3">{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          )}
          {pages > 1 && (
            <nav className="pager" aria-label="Pagination">
              <Button variant="outline" size="sm" iconOnly aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)} leadingIcon={<Icon name="chevronLeft" size={16} />} />
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Button key={n} size="sm" variant={n === current ? "solid" : "outline"} intent={n === current ? "primary" : "default"} aria-current={n === current ? "page" : undefined} onClick={() => setPage(n)}>{n}</Button>
              ))}
              <Button variant="outline" size="sm" iconOnly aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)} leadingIcon={<Icon name="chevronRight" size={16} />} />
            </nav>
          )}
        </section>
      </div>
      {filtersOpen && <button type="button" className="scrim" aria-label="Close filters" onClick={() => setFiltersOpen(false)} />}
    </div>
  );
}

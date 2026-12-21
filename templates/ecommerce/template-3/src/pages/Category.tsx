import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button, Checkbox, Select } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumb } from "../components/ui";
import { brands, categoryBySlug, inr, products } from "../data/catalog";

type Sort = "relevance" | "low" | "high" | "rating" | "discount";
const PAGE_SIZE = 8;
const MAX_PRICE = 150000;
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function CategoryPage() {
  const { slug = "all" } = useParams();
  const [params] = useSearchParams();
  const category = categoryBySlug(slug);
  const query = (params.get("q") ?? "").toLowerCase();
  const dealOnly = params.get("deal") === "1";
  const newOnly = params.get("new") === "1";
  const subParam = params.get("sub");
  const brandParam = params.get("brand");

  const [sel, setSel] = useState<string[]>(brandParam ? [brandParam] : []);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<Sort>(params.get("sort") === "rating" ? "rating" : "relevance");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");

  // Reset paging when the route or its query changes (state adjusted during render, no effect needed).
  const key = `${slug}?${params.toString()}`;
  const [lastKey, setLastKey] = useState(key);
  if (lastKey !== key) { setLastKey(key); setPage(1); setSel(brandParam ? [brandParam] : []); }

  const filtered = useMemo(() => {
    const list = products.filter((p) =>
      (slug === "all" || p.category === slug) &&
      (!subParam || p.sub === subParam) &&
      (!query || `${p.name} ${p.brand} ${p.sub}`.toLowerCase().includes(query)) &&
      (!dealOnly || p.deal) && (!newOnly || p.isNew) &&
      (sel.length === 0 || sel.includes(p.brand)) && p.price <= maxPrice && p.rating >= minRating);
    const out = [...list];
    if (sort === "low") out.sort((a, b) => a.price - b.price);
    if (sort === "high") out.sort((a, b) => b.price - a.price);
    if (sort === "rating") out.sort((a, b) => b.rating - a.rating);
    if (sort === "discount") out.sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
    return out;
  }, [slug, subParam, query, dealOnly, newOnly, sel, maxPrice, minRating, sort]);

  const pool = products.filter((p) => slug === "all" || p.category === slug);
  const brandOptions = brands.filter((b) => pool.some((p) => p.brand === b));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const title = query ? `Results for “${params.get("q")}”` : dealOnly ? "Deals of the Day" : newOnly ? "New Arrivals" : subParam ?? category?.name ?? "All Products";
  const reset = () => { setSel([]); setMaxPrice(MAX_PRICE); setMinRating(0); setPage(1); };

  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, ...(category ? [{ label: category.name, to: subParam ? `/category/${slug}` : undefined }] : [{ label: "All Products" }]), ...(subParam ? [{ label: subParam }] : [])]} />
      <div className="listing">
        <aside className={`filters${filtersOpen ? " is-open" : ""}`} aria-label="Filters">
          <div className="filters__head">
            <h2>Filters</h2>
            <Button variant="plain" size="xs" onClick={reset}>Clear all</Button>
            <Button className="filters__close" variant="plain" size="sm" iconOnly aria-label="Close filters" onClick={() => setFiltersOpen(false)} leadingIcon={<Icon name="close" size={20} />} />
          </div>
          <fieldset className="filters__group">
            <legend>Brand</legend>
            {brandOptions.map((b) => <Checkbox key={b} size="sm" label={b} checked={sel.includes(b)} onChange={() => { setSel(toggle(sel, b)); setPage(1); }} />)}
          </fieldset>
          <div className="filters__group">
            <label htmlFor="price-range" className="filters__label">Price range</label>
            <input id="price-range" className="range" type="range" min={500} max={MAX_PRICE} step={500} value={maxPrice} onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }} />
            <div className="filters__range"><span>{inr(500)}</span><span>{inr(maxPrice)}</span></div>
          </div>
          <fieldset className="filters__group">
            <legend>Customer rating</legend>
            <div className="size-row">
              {[0, 3, 4, 4.5].map((r) => <button key={r} type="button" className={`size${minRating === r ? " is-selected" : ""}`} aria-pressed={minRating === r} onClick={() => { setMinRating(r); setPage(1); }}>{r === 0 ? "Any" : `${r}★ & up`}</button>)}
            </div>
          </fieldset>
          <Button className="filters__apply" intent="primary" fullWidth onClick={() => setFiltersOpen(false)}>Show {filtered.length} results</Button>
        </aside>

        <section className="listing__main">
          <div className="listing__bar">
            <div><h1>{title}</h1><p className="muted">{filtered.length} {filtered.length === 1 ? "result" : "results"}</p></div>
            <div className="listing__tools">
              <Button className="listing__filter-btn" variant="outline" size="sm" onClick={() => setFiltersOpen(true)} leadingIcon={<Icon name="filter" size={16} />}>Filter</Button>
              <Select size="sm" aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="relevance">Sort: Relevance</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Discount</option>
              </Select>
              <div className="view-toggle" role="group" aria-label="Layout">
                <Button variant={view === "grid" ? "soft" : "plain"} intent="primary" size="sm" iconOnly aria-pressed={view === "grid"} aria-label="Grid view" onClick={() => setView("grid")} leadingIcon={<Icon name="grid" size={18} />} />
                <Button variant={view === "list" ? "soft" : "plain"} intent="primary" size="sm" iconOnly aria-pressed={view === "list"} aria-label="List view" onClick={() => setView("list")} leadingIcon={<Icon name="list" size={18} />} />
              </div>
            </div>
          </div>
          {shown.length === 0 ? (
            <div className="empty"><Icon name="search" size={40} /><h2>No products match</h2><p>Try removing a filter or searching for something else.</p><Button intent="primary" onClick={reset}>Clear filters</Button></div>
          ) : (
            <div className={`grid ${view === "list" ? "grid--list" : "grid--3"}`}>{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div>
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

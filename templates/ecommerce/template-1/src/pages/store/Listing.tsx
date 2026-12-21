import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { Button, Tag, Text } from "@tantuui/react";
import { categoryById } from "../../data/categories";
import { EmptyState } from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Icon";
import { Drawer } from "../../components/common/Overlays";
import { Pagination } from "../../components/common/Pagination";
import { Breadcrumbs, type Crumb } from "../../components/common/PageHeader";
import { FilterSidebar } from "../../components/product/FilterSidebar";
import { ProductGrid } from "../../components/product/ProductGrid";
import { SortDropdown } from "../../components/product/SortDropdown";
import { activeFilterCount, emptyFilters, PRICE_CEILING, filterProducts, isSortKey, sortProducts, type Filters } from "../../hooks/catalog";
import type { Product } from "../../types";

const PAGE_SIZE = 8;

interface Props {
  title: string;
  description?: string;
  crumbs: Crumb[];
  base: Product[];
  initialFilters?: Partial<Filters>;
  emoji?: string;
  chips?: { label: string; to: string }[];
}

/** Shared listing: filters, sort, grid/list toggle and pagination. Sort and page live in the URL. */
export function Listing({ title, description, crumbs, base, initialFilters, emoji = "🛍️", chips = [] }: Props) {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState<Filters>({ ...emptyFilters, ...initialFilters });
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [drawer, setDrawer] = useState(false);

  const sortParam = params.get("sort");
  const sort = isSortKey(sortParam) ? sortParam : "relevance";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const result = useMemo(() => sortProducts(filterProducts(base, filters), sort), [base, filters, sort]);
  const pageCount = Math.max(1, Math.ceil(result.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const slice = result.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const patch = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) (v === null ? p.delete(k) : p.set(k, v));
    setParams(p, { replace: true });
  };
  const applyFilters = (f: Filters) => { setFilters(f); patch({ page: null }); };
  const count = activeFilterCount(filters);

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <section className="list-banner" aria-label={title}>
        <div className="list-banner__copy">
          <Text as="h1" size="3xl" weight="extrabold">{title}</Text>
          <Text as="p" color="secondary">{description ?? `${result.length} products to explore`}</Text>
          {chips.length > 0 && (
            <ul className="list-banner__chips" aria-label="Quick links">
              {chips.map((c) => <li key={c.label}><Link to={c.to}>{c.label}</Link></li>)}
            </ul>
          )}
        </div>
        <span className="list-banner__emoji" aria-hidden="true">{emoji}</span>
      </section>
      <div className="listing">
        <aside className="listing__filters" aria-label="Filters"><FilterSidebar filters={filters} onChange={applyFilters} /></aside>
        <section className="listing__results">
          <div className="toolbar">
            <Button className="toolbar__filter-btn" variant="outline" size="sm" onClick={() => setDrawer(true)} leadingIcon={<Icon name="filter" size={16} />}>
              Filters{count ? ` (${count})` : ""}
            </Button>
            <Text as="p" size="sm" color="secondary" className="toolbar__count">{result.length} results</Text>
            <SortDropdown value={sort} onChange={(v) => patch({ sort: v, page: null })} />
            <div className="toolbar__layout" role="group" aria-label="Layout">
              <Button variant={layout === "grid" ? "soft" : "plain"} intent="primary" size="sm" iconOnly aria-pressed={layout === "grid"} aria-label="Grid view" onClick={() => setLayout("grid")} leadingIcon={<Icon name="grid" size={16} />} />
              <Button variant={layout === "list" ? "soft" : "plain"} intent="primary" size="sm" iconOnly aria-pressed={layout === "list"} aria-label="List view" onClick={() => setLayout("list")} leadingIcon={<Icon name="list" size={16} />} />
            </div>
          </div>
          {count > 0 && (
            <div className="active-filters" aria-label="Active filters">
              {filters.categories.map((c) => <Tag key={c} label={categoryById(c)?.name ?? c} variant="outlined" intent="primary" size="sm" onRemove={() => applyFilters({ ...filters, categories: filters.categories.filter((x) => x !== c) })} />)}
              {filters.brands.map((b) => <Tag key={b} label={b} variant="outlined" intent="primary" size="sm" onRemove={() => applyFilters({ ...filters, brands: filters.brands.filter((x) => x !== b) })} />)}
              {filters.maxPrice < PRICE_CEILING && <Tag label={`Under ₹${filters.maxPrice.toLocaleString("en-IN")}`} variant="outlined" intent="primary" size="sm" onRemove={() => applyFilters({ ...filters, maxPrice: PRICE_CEILING })} />}
              {filters.minRating > 0 && <Tag label={`${filters.minRating}★ & above`} variant="outlined" intent="primary" size="sm" onRemove={() => applyFilters({ ...filters, minRating: 0 })} />}
              {filters.dealsOnly && <Tag label="Deals only" variant="outlined" intent="primary" size="sm" onRemove={() => applyFilters({ ...filters, dealsOnly: false })} />}
              <Button variant="plain" size="xs" onClick={() => applyFilters(emptyFilters)}>Clear all</Button>
            </div>
          )}
          {slice.length === 0 ? (
            <EmptyState title="No products match" text="Try removing a filter or searching for something else." action={<Button intent="primary" onClick={() => applyFilters(emptyFilters)}>Clear filters</Button>} />
          ) : (
            <ProductGrid products={slice} layout={layout} />
          )}
          <Pagination page={current} pageCount={pageCount} onChange={(n) => patch({ page: String(n) })} />
        </section>
      </div>
      <Drawer isOpen={drawer} onClose={() => setDrawer(false)} title="Filters" footer={<Button fullWidth intent="primary" onClick={() => setDrawer(false)}>Show {result.length} results</Button>}>
        <FilterSidebar filters={filters} onChange={applyFilters} />
      </Drawer>
    </>
  );
}

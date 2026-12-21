import type { Product } from "../types";

export type SortKey = "relevance" | "popular" | "new" | "price-asc" | "price-desc" | "rating";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "popular", label: "Popularity" },
  { value: "new", label: "New arrivals" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Customer rating" },
];

export interface Filters {
  categories: string[];
  brands: string[];
  maxPrice: number;
  minRating: number;
  dealsOnly: boolean;
}

export const PRICE_CEILING = 8000;
export const emptyFilters: Filters = { categories: [], brands: [], maxPrice: PRICE_CEILING, minRating: 0, dealsOnly: false };

export const activeFilterCount = (f: Filters) =>
  f.categories.length + f.brands.length + (f.maxPrice < PRICE_CEILING ? 1 : 0) + (f.minRating > 0 ? 1 : 0) + (f.dealsOnly ? 1 : 0);

export function filterProducts(list: Product[], f: Filters): Product[] {
  return list.filter(
    (p) =>
      (f.categories.length === 0 || f.categories.includes(p.category)) &&
      (f.brands.length === 0 || f.brands.includes(p.brand)) &&
      p.price <= f.maxPrice &&
      p.rating >= f.minRating &&
      (!f.dealsOnly || p.tags.includes("deal")),
  );
}

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const s = [...list];
  switch (sort) {
    case "price-asc": return s.sort((a, b) => a.price - b.price);
    case "price-desc": return s.sort((a, b) => b.price - a.price);
    case "rating": return s.sort((a, b) => b.rating - a.rating);
    case "popular": return s.sort((a, b) => b.reviewCount - a.reviewCount);
    case "new": return s.sort((a, b) => Number(b.tags.includes("new")) - Number(a.tags.includes("new")));
    default: return s;
  }
}

export const isSortKey = (v: string | null): v is SortKey => SORT_OPTIONS.some((o) => o.value === v);

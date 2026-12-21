import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { SearchBar } from "../../components/common/SearchBar";
import { products } from "../../data/products";
import { categories } from "../../data/categories";
import { Listing } from "./Listing";

export function SearchResultsPage() {
  const [params] = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const matches = useMemo(() => {
    const t = q.toLowerCase();
    if (!t) return [];
    return products.filter((p) => [p.name, p.brand, p.category, ...p.tags].some((x) => x.toLowerCase().includes(t)));
  }, [q]);

  if (matches.length === 0) {
    return (
      <>
        <div className="search-page__bar"><SearchBar initial={q} /></div>
        <EmptyState
          icon="search"
          title={q ? `No results for “${q}”` : "Search the store"}
          text={q ? "Check the spelling or try a broader term." : "Type a product, brand or category."}
          action={<div className="chips">{categories.slice(0, 5).map((c) => <Link key={c.id} to={`/products?category=${c.id}`}><Button variant="outline" size="sm">{c.emoji} {c.name}</Button></Link>)}</div>}
        />
      </>
    );
  }
  return (
    <>
      <div className="search-page__bar"><SearchBar initial={q} /></div>
      <Listing key={q} emoji="🔎" title={`Results for “${q}”`} crumbs={[{ label: "Home", to: "/" }, { label: "Search" }]} base={matches} />
    </>
  );
}

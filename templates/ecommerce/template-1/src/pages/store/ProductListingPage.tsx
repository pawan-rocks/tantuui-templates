import { useSearchParams } from "react-router-dom";
import { categoryById } from "../../data/categories";
import { products } from "../../data/products";
import { Listing } from "./Listing";

export function ProductListingPage() {
  const [params] = useSearchParams();
  const cat = params.get("category");
  const max = Number(params.get("max")) || undefined;
  const category = cat ? categoryById(cat) : undefined;
  const title = category ? category.name : "All Products";
  return (
    <Listing
      key={`${cat ?? "all"}-${max ?? ""}`}
      title={title}
      crumbs={[{ label: "Home", to: "/" }, ...(category ? [{ label: "Categories", to: "/categories" }] : []), { label: title }]}
      base={products}
      emoji={category?.emoji}
      chips={category?.children.map((c) => ({ label: c, to: `/search?q=${encodeURIComponent(c)}` }))}
      initialFilters={{ ...(category ? { categories: [category.id] } : {}), ...(max ? { maxPrice: max } : {}) }}
    />
  );
}

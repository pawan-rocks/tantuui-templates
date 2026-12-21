import type { Product } from "../../types";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, layout = "grid" }: { products: Product[]; layout?: "grid" | "list" }) {
  return (
    <div className={`product-grid${layout === "list" ? " product-grid--list" : ""}`}>
      {products.map((p) => <ProductCard key={p.id} product={p} layout={layout} />)}
    </div>
  );
}

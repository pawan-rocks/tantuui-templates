import { Link } from "react-router-dom";
import { products } from "../../data/products";
import { Tabs } from "../common/Tabs";
import { ProductGrid } from "../product/ProductGrid";

const pick = (cat?: string) =>
  [...products].filter((p) => !cat || p.category === cat).sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5);

export function TrendingTabs() {
  return (
    <section className="block" aria-labelledby="trend-title">
      <div className="block__head">
        <h2 id="trend-title" className="block__title">Trending Now</h2>
        <Link to="/products?sort=popular" className="block__link">View all</Link>
      </div>
      <Tabs
        items={[
          { id: "all", label: "All", content: <ProductGrid products={pick()} /> },
          { id: "fashion", label: "Fashion", content: <ProductGrid products={pick("fashion")} /> },
          { id: "electronics", label: "Electronics", content: <ProductGrid products={pick("electronics")} /> },
          { id: "home", label: "Home & Living", content: <ProductGrid products={pick("home")} /> },
          { id: "beauty", label: "Beauty", content: <ProductGrid products={pick("beauty")} /> },
        ]}
      />
    </section>
  );
}

import { Link } from "react-router-dom";
import { products } from "../../data/products";

const brands = [...new Set(products.map((p) => p.brand))];

export function BrandsStrip() {
  return (
    <section className="block" aria-labelledby="brands-title">
      <div className="block__head"><h2 id="brands-title" className="block__title">Top Brands</h2></div>
      <ul className="brands">
        {brands.map((b) => <li key={b}><Link to={`/search?q=${encodeURIComponent(b)}`}>{b}</Link></li>)}
      </ul>
    </section>
  );
}

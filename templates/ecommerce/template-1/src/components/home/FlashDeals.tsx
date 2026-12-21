import { Link } from "react-router-dom";
import { products } from "../../data/products";
import { Icon } from "../common/Icon";
import { ProductRow } from "./ProductRow";
import { useCountdown } from "./useCountdown";

export function FlashDeals() {
  const { h, m, s } = useCountdown(8 * 3600 + 45 * 60 + 12);
  const deals = products.filter((p) => p.tags.includes("deal"));
  return (
    <section className="block block--flash" aria-labelledby="flash-title">
      <div className="block__head">
        <h2 id="flash-title" className="block__title"><Icon name="flame" size={24} /> Flash Deals</h2>
        <div className="countdown" role="timer" aria-label={`Ends in ${h} hours ${m} minutes ${s} seconds`}>
          <span className="countdown__label">Ends in</span>
          {[h, m, s].map((v, i) => <span key={i} className="countdown__box">{v}</span>)}
        </div>
        <Link to="/deals" className="block__link">View all</Link>
      </div>
      <ProductRow products={deals} showSold label="Flash deals" />
    </section>
  );
}

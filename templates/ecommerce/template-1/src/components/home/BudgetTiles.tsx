import { Link } from "react-router-dom";

const TILES = [
  { max: 999, label: "Under ₹999", sub: "Everyday steals" },
  { max: 1999, label: "Under ₹1,999", sub: "Smart picks" },
  { max: 3999, label: "Under ₹3,999", sub: "Premium for less" },
  { max: 8000, label: "Under ₹8,000", sub: "Top of the range" },
] as const;

export function BudgetTiles() {
  return (
    <section className="block" aria-labelledby="budget-title">
      <div className="block__head"><h2 id="budget-title" className="block__title">Shop by Budget</h2></div>
      <ul className="budget">
        {TILES.map((t) => (
          <li key={t.max}><Link to={`/products?max=${t.max}&sort=price-asc`}><strong>{t.label}</strong><span>{t.sub}</span></Link></li>
        ))}
      </ul>
    </section>
  );
}

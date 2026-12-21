import { Link } from "react-router-dom";

const BANNERS = [
  { id: "fashion", title: "Fashion Fiesta", text: "Up to 60% off", emoji: "👗", to: "/products?category=fashion" },
  { id: "tech", title: "Tech Fest", text: "Starting ₹799", emoji: "🎧", to: "/products?category=electronics" },
  { id: "home", title: "Home Refresh", text: "Min 40% off", emoji: "🛋️", to: "/products?category=home" },
] as const;

export function PromoBanners() {
  return (
    <section className="promos" aria-label="Featured collections">
      {BANNERS.map((b) => (
        <Link key={b.id} to={b.to} className="promo" data-variant={b.id}>
          <div><small>Collection</small><strong>{b.title}</strong><span>{b.text}</span><em>Shop now</em></div>
          <span className="promo__emoji" aria-hidden="true">{b.emoji}</span>
        </Link>
      ))}
    </section>
  );
}

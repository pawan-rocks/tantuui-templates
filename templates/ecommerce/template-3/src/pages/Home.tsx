import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { Icon, type IconName } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { SectionHead } from "../components/ui";
import { brands, categories, products } from "../data/catalog";

const perks: { icon: IconName; title: string; text: string }[] = [
  { icon: "truck", title: "Free Delivery", text: "Above ₹999" },
  { icon: "refresh", title: "Easy Returns", text: "10 day policy" },
  { icon: "shield", title: "Secure Payments", text: "100% protected" },
  { icon: "headset", title: "24/7 Support", text: "Always here" },
];
const slides = [
  { title: "Electronics Festive Deals", text: "Up to 60% off on laptops, mobiles, TVs and more.", emoji: "💻", to: "/category/electronics" },
  { title: "Home & Kitchen Sale", text: "Appliances and cookware from top brands.", emoji: "🍳", to: "/category/home-kitchen" },
  { title: "Fashion Fest", text: "Fresh styles starting at ₹499.", emoji: "👟", to: "/category/fashion" },
];

function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => (s > 0 ? s - 1 : seconds)), 1000);
    return () => window.clearInterval(t);
  }, [seconds]);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(left / 3600))}:${p(Math.floor((left % 3600) / 60))}:${p(left % 60)}`;
}

export function HomePage() {
  const [slide, setSlide] = useState(0);
  const s = slides[slide];
  const time = useCountdown(4 * 3600 + 25 * 60);
  const deals = products.filter((p) => p.deal).slice(0, 5);
  return (
    <>
      <section className="container home-top">
        <aside className="catlist" aria-label="Categories">
          <ul>{categories.map((c) => <li key={c.slug}><Link to={`/category/${c.slug}`}><span aria-hidden="true">{c.emoji}</span>{c.name}<Icon name="chevronRight" size={14} /></Link></li>)}</ul>
        </aside>
        <div className="banner">
          <div className="banner__copy">
            <span className="banner__tag">Limited time</span>
            <h1>{s.title}</h1>
            <p>{s.text}</p>
            <Link className="banner__cta" to={s.to}>Shop Now <Icon name="chevronRight" size={16} /></Link>
          </div>
          <div className="banner__art" aria-hidden="true">{s.emoji}</div>
          <div className="banner__dots" role="tablist" aria-label="Slides">
            {slides.map((x, i) => <button key={x.title} type="button" role="tab" aria-selected={i === slide} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} />)}
          </div>
        </div>
      </section>

      <section className="container"><ul className="perks">{perks.map((p) => <li key={p.title}><Icon name={p.icon} size={22} /><div><strong>{p.title}</strong><span>{p.text}</span></div></li>)}</ul></section>

      <section className="container">
        <div className="flash">
          <div className="flash__head"><h2><Icon name="flame" size={22} />Flash Deals</h2><span className="flash__timer" role="timer" aria-label="Time left">Ends in <strong>{time}</strong></span><Link to="/category/all?deal=1">See all <Icon name="chevronRight" size={14} /></Link></div>
          <div className="grid grid--5">{deals.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </div>
      </section>

      <section className="container">
        <SectionHead title="Shop by Category" />
        <ul className="cat-tiles">
          {categories.map((c) => <li key={c.slug}><Link to={`/category/${c.slug}`} data-tone={c.tone}><span aria-hidden="true">{c.emoji}</span>{c.name}</Link></li>)}
        </ul>
      </section>

      <section className="container">
        <SectionHead title="Best Sellers" to="/category/electronics?sort=rating" />
        <div className="grid grid--5">{[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 10).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section className="container">
        <div className="promo">
          <div data-tone="brand-blue"><h3>Upgrade your workspace</h3><p>Laptops from ₹49,999 with no-cost EMI.</p><Link to="/category/electronics?sub=Laptops">Explore laptops <Icon name="chevronRight" size={14} /></Link></div>
          <div data-tone="orange"><h3>Smart kitchen</h3><p>Air fryers, mixers and more up to 40% off.</p><Link to="/category/home-kitchen">Shop kitchen <Icon name="chevronRight" size={14} /></Link></div>
        </div>
      </section>

      <section className="container">
        <SectionHead title="Top Brands" />
        <ul className="brands">{brands.map((b) => <li key={b}><Link to={`/category/all?brand=${encodeURIComponent(b)}`}>{b}</Link></li>)}</ul>
        <div className="row row--center"><Button variant="outline" intent="primary" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top</Button></div>
      </section>
    </>
  );
}

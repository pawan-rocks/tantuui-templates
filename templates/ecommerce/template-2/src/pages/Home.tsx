import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Input } from "@tantuui/react";
import { Icon, type IconName } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { SectionHead } from "../components/ui";
import { categories, products } from "../data/catalog";

const perks: { icon: IconName; title: string; text: string }[] = [
  { icon: "truck", title: "Free Delivery", text: "On orders over ₹1,999" },
  { icon: "refresh", title: "Easy Returns", text: "Within 7 days" },
  { icon: "shield", title: "Secure Payment", text: "100% safe" },
  { icon: "headset", title: "24/7 Support", text: "Always here" },
];

const slides = [
  { kicker: "New Collection", title: "Autumn / Winter Collection", text: "Modern styles for the modern lifestyle.", emoji: "🧥", tone: "brand-primary", to: "/category/women" },
  { kicker: "Just In", title: "Accessories Edit", text: "Bags, sneakers and little finishing touches.", emoji: "👜", tone: "brand-pink", to: "/category/accessories" },
  { kicker: "Up to 40% off", title: "End of Season Sale", text: "Last chance to grab your favourites.", emoji: "🛍️", tone: "rose", to: "/category/all?sale=1" },
] as const;

export function HomePage() {
  const [slide, setSlide] = useState(0);
  const s = slides[slide];
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  return (
    <>
      <section className="container">
        <div className="hero" data-tone={s.tone}>
          <Button className="hero__nav hero__nav--prev" variant="plain" size="sm" iconOnly aria-label="Previous slide" onClick={() => setSlide((slide + slides.length - 1) % slides.length)} leadingIcon={<Icon name="chevronLeft" size={20} />} />
          <div className="hero__copy">
            <span className="hero__kicker">{s.kicker}</span>
            <h1>{s.title}</h1>
            <p>{s.text}</p>
            <div className="row">
              <Link className="hero__cta" to="/category/women">Shop Women <Icon name="chevronRight" size={16} /></Link>
              <Link className="hero__ghost" to="/category/men">Shop Men</Link>
            </div>
          </div>
          <div className="hero__art" aria-hidden="true">{s.emoji}</div>
          <Button className="hero__nav hero__nav--next" variant="plain" size="sm" iconOnly aria-label="Next slide" onClick={() => setSlide((slide + 1) % slides.length)} leadingIcon={<Icon name="chevronRight" size={20} />} />
          <div className="hero__dots" role="tablist" aria-label="Slides">
            {slides.map((x, i) => <button key={x.title} type="button" role="tab" aria-selected={i === slide} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} />)}
          </div>
        </div>
      </section>

      <section className="container">
        <ul className="perks">
          {perks.map((p) => <li key={p.title}><Icon name={p.icon} size={22} /><div><strong>{p.title}</strong><span>{p.text}</span></div></li>)}
        </ul>
      </section>

      <section className="container">
        <SectionHead title="Shop by Category" />
        <ul className="cat-row">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link to={`/category/${c.slug}`}><span className="cat-row__bubble" data-tone={c.tone} aria-hidden="true">{c.emoji}</span>{c.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container">
        <SectionHead title="Trending Now" to="/category/all" />
        <div className="grid">{products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section className="container">
        <div className="lookbook">
          <div className="lookbook__tile" data-tone="brand-pink"><span aria-hidden="true">🌸</span><div><h3>The Spring Lookbook</h3><p>Soft florals and pastel layers.</p><Link to="/category/women">Explore <Icon name="chevronRight" size={14} /></Link></div></div>
          <div className="lookbook__tile" data-tone="info"><span aria-hidden="true">👔</span><div><h3>Smart Casuals</h3><p>Shirts, jeans and jackets for men.</p><Link to="/category/men">Explore <Icon name="chevronRight" size={14} /></Link></div></div>
          <div className="lookbook__tile" data-tone="warning"><span aria-hidden="true">🧸</span><div><h3>Little Tantu</h3><p>Playful picks for kids.</p><Link to="/category/kids">Explore <Icon name="chevronRight" size={14} /></Link></div></div>
        </div>
      </section>

      <section className="container">
        <SectionHead title="New Arrivals" to="/category/all?new=1" />
        <div className="grid">{products.filter((p) => p.isNew).concat(products.slice(8, 13)).slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section className="container">
        <form className="newsletter" onSubmit={(e) => { e.preventDefault(); setJoined(true); }}>
          <div><h2>Join the Tantu club</h2><p>Get 10% off your first order and early access to new drops.</p></div>
          {joined ? <p className="newsletter__done"><Icon name="check" size={18} /> You are in. Check your inbox.</p> : (
            <div className="newsletter__field">
              <Input type="email" required aria-label="Email address" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} leadingIcon={<Icon name="mail" size={16} />} />
              <Button type="submit" intent="primary">Subscribe</Button>
            </div>
          )}
        </form>
      </section>
    </>
  );
}

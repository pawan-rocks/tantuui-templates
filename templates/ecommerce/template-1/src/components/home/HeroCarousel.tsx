import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { Icon } from "../common/Icon";

const SLIDES = [
  { id: "fashion", tag: "New Season", title: "Discover the Latest Trends", text: "Up to 50% off on fashion, footwear and accessories.", cta: "Shop Fashion", to: "/products?category=fashion", emoji: "🛍️", floats: ["👟", "👗", "🧥"] },
  { id: "audio", tag: "Tech Fest", title: "Sound That Moves You", text: "Headphones and speakers starting at just ₹1,799.", cta: "Shop Audio", to: "/products?category=electronics", emoji: "🎧", floats: ["🔊", "⌚", "📱"] },
  { id: "home", tag: "Home Makeover", title: "Fresh Looks for Every Room", text: "Minimum 40% off on decor, cookware and more.", cta: "Shop Home", to: "/products?category=home", emoji: "🛋️", floats: ["🏺", "🍳", "🪴"] },
] as const;

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % SLIDES.length), 5500);
    return () => window.clearInterval(t);
  }, [paused]);

  return (
    <section
      className="hero-car"
      aria-roledescription="carousel"
      aria-label="Featured offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {SLIDES.map((s, n) => (
        <div key={s.id} className="hero-car__slide" data-slide={s.id} data-active={n === i} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${SLIDES.length}`} aria-hidden={n !== i}>
          <div className="hero-car__copy">
            <span className="hero-car__tag">{s.tag}</span>
            <h1 className="hero-car__title">{s.title}</h1>
            <p className="hero-car__text">{s.text}</p>
            <div className="hero-car__cta">
              <Link to={s.to} tabIndex={n === i ? 0 : -1}><Button size="lg" intent="primary" trailingIcon={<Icon name="chevronRight" size={16} />}>{s.cta}</Button></Link>
              <Link to="/deals" tabIndex={n === i ? 0 : -1}><Button size="lg" variant="outline">Explore Deals</Button></Link>
            </div>
          </div>
          <div className="hero-car__art" aria-hidden="true">
            <span className="hero-car__emoji">{s.emoji}</span>
            {s.floats.map((f, k) => <span key={f} className={`hero-car__float hero-car__float--${k}`}>{f}</span>)}
          </div>
        </div>
      ))}
      <button type="button" className="hero-car__nav hero-car__nav--prev" aria-label="Previous slide" onClick={() => go(i - 1)}><Icon name="chevronLeft" size={20} /></button>
      <button type="button" className="hero-car__nav hero-car__nav--next" aria-label="Next slide" onClick={() => go(i + 1)}><Icon name="chevronRight" size={20} /></button>
      <div className="hero-car__dots" role="tablist" aria-label="Choose slide">
        {SLIDES.map((s, n) => (
          <button key={s.id} type="button" role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}`} className={`hero-car__dot${n === i ? " is-active" : ""}`} onClick={() => setI(n)} />
        ))}
      </div>
    </section>
  );
}

export function HeroTiles() {
  return (
    <div className="hero-tiles">
      <Link to="/offers" className="hero-tile hero-tile--a">
        <span className="hero-tile__emoji" aria-hidden="true">👗</span>
        <div><small>Limited time</small><strong>Flat 20% off Fashion</strong><span>Code STYLE20</span></div>
      </Link>
      <Link to="/deals" className="hero-tile hero-tile--b">
        <span className="hero-tile__emoji" aria-hidden="true">⚡</span>
        <div><small>Today only</small><strong>Flash Deals up to 70% off</strong><span>Shop now</span></div>
      </Link>
    </div>
  );
}

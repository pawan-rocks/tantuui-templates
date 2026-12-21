import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, Input } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { Art, Breadcrumb, Price, QtyStepper, Rating, SectionHead, Swatch } from "../components/ui";
import { categoryBySlug, inr, productById, products, reviewers } from "../data/catalog";
import { useStore } from "../hooks/useStore";

export function ProductPage() {
  const { id = "" } = useParams();
  const product = productById(id);
  if (!product) return <div className="container"><div className="empty"><Icon name="search" size={40} /><h1>Product not found</h1><Link to="/category/all">Browse all products</Link></div></div>;
  // Key by product so selection state resets when moving between related products.
  return <ProductView key={product.id} id={product.id} />;
}

function ProductView({ id }: { id: string }) {
  const p = productById(id)!;
  const { add, wishlist, toggleWishlist } = useStore();
  const navigate = useNavigate();
  const [color, setColor] = useState(p.colors[0].name);
  const [variant, setVariant] = useState(p.variants[0]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"specs" | "reviews">("specs");
  const [view, setView] = useState(0);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const category = categoryBySlug(p.category);
  const wished = wishlist.includes(p.id);
  const activeColor = p.colors.find((c) => c.name === color) ?? p.colors[0];
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 5);
  const views = [p.emoji, "🔌", "📦", "📐"];
  const emi = Math.round(p.price / 12);

  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: category?.name ?? "Shop", to: `/category/${p.category}` }, { label: p.name }]} />
      <div className="pdp">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {views.map((v, i) => (
              <button key={i} type="button" className={i === view ? "is-selected" : ""} aria-label={`View ${i + 1}`} aria-pressed={i === view} onClick={() => setView(i)}><Art emoji={v} tone={i === 0 ? activeColor.tone : p.tone} size="sm" /></button>
            ))}
          </div>
          <Art emoji={views[view]} tone={view === 0 ? activeColor.tone : p.tone} size="lg" />
        </div>
        <div className="pdp__info">
          <p className="muted">{p.brand}</p>
          <h1>{p.name}</h1>
          <div className="row"><Rating value={p.rating} count={p.reviews} /><span className="muted">{p.reviews.toLocaleString("en-IN")} ratings</span></div>
          <Price product={p} large />
          <p className="pdp__emi"><Icon name="card" size={16} />No-cost EMI from <strong>{inr(emi)}/month</strong></p>
          <ul className="bullets">{p.highlights.map((h) => <li key={h}><Icon name="check" size={16} />{h}</li>)}</ul>

          <div className="pdp__opt"><span className="pdp__label">Colour: <strong>{color}</strong></span>
            <div className="swatch-row">{p.colors.map((c) => <Swatch key={c.name} tone={c.tone} label={c.name} selected={c.name === color} onClick={() => setColor(c.name)} />)}</div></div>
          {p.variants.length > 1 && <div className="pdp__opt"><span className="pdp__label">Configuration: <strong>{variant}</strong></span>
            <div className="size-row">{p.variants.map((v) => <button key={v} type="button" className={`size${v === variant ? " is-selected" : ""}`} aria-pressed={v === variant} onClick={() => setVariant(v)}>{v}</button>)}</div></div>}
          <div className="pdp__opt"><span className="pdp__label">Quantity</span><QtyStepper value={qty} onChange={setQty} label="Quantity" /></div>

          <form className="pin" onSubmit={(e) => { e.preventDefault(); setPinMsg(/^\d{6}$/.test(pin) ? `Delivery to ${pin} by ${new Date(Date.now() + 3 * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}.` : "Enter a valid 6 digit pincode."); }}>
            <Input aria-label="Delivery pincode" placeholder="Check delivery pincode" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value)} leadingIcon={<Icon name="pin" size={16} />} />
            <Button type="submit" variant="outline" intent="primary">Check</Button>
            {pinMsg && <p role="status" className="muted">{pinMsg}</p>}
          </form>
          <p className={p.stock < 10 ? "text-danger" : "text-success"}>{p.stock < 10 ? `Only ${p.stock} left in stock` : "In stock"}</p>

          <div className="pdp__actions">
            <Button size="lg" intent="primary" onClick={() => add(p.id, { color, size: variant, qty })} leadingIcon={<Icon name="cart" size={18} />}>Add to Cart</Button>
            <Button size="lg" variant="outline" intent="primary" onClick={() => { add(p.id, { color, size: variant, qty }); navigate("/cart"); }}>Buy Now</Button>
            <Button size="lg" variant="outline" iconOnly aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWishlist(p.id)} leadingIcon={<Icon name="heart" size={18} filled={wished} />} />
          </div>
          <ul className="pdp__perks">
            <li><Icon name="truck" size={16} />Free delivery over ₹999</li>
            <li><Icon name="refresh" size={16} />10 day returns</li>
            <li><Icon name="shield" size={16} />1 year brand warranty</li>
          </ul>
        </div>
      </div>

      <section className="card">
        <div className="tabs" role="tablist" aria-label="Product information">
          <button type="button" role="tab" id="tab-specs" aria-selected={tab === "specs"} aria-controls="panel-specs" onClick={() => setTab("specs")}>Specifications</button>
          <button type="button" role="tab" id="tab-reviews" aria-selected={tab === "reviews"} aria-controls="panel-reviews" onClick={() => setTab("reviews")}>Reviews ({p.reviews.toLocaleString("en-IN")})</button>
        </div>
        {tab === "specs" ? (
          <dl id="panel-specs" role="tabpanel" aria-labelledby="tab-specs" className="kv">{p.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        ) : (
          <div id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" className="stack">
            {reviewers.map((r) => (
              <article key={r.name} className="review"><div className="row"><Rating value={r.rating} /><strong>{r.title}</strong></div><p>{r.text}</p><p className="muted">{r.name} · {r.date} · Verified purchase</p></article>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && <section><SectionHead title="Similar products" to={`/category/${p.category}`} /><div className="grid grid--5">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div></section>}
    </div>
  );
}

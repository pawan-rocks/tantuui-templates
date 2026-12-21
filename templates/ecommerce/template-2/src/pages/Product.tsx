import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { Art, Breadcrumb, Price, QtyStepper, Rating, SectionHead, Swatch } from "../components/ui";
import { categoryBySlug, products, reviewers, productById } from "../data/catalog";
import { useStore } from "../hooks/useStore";

export function ProductPage() {
  const { id = "" } = useParams();
  const product = productById(id);
  if (!product) return <NotFoundProduct />;
  // Key by product so selection state resets when navigating between related products.
  return <ProductView key={product.id} id={product.id} />;
}

function NotFoundProduct() {
  return (
    <div className="container"><div className="empty"><Icon name="search" size={40} /><h1>Product not found</h1><Link to="/category/all">Browse all products</Link></div></div>
  );
}

function ProductView({ id }: { id: string }) {
  const p = productById(id)!;
  const { add, wishlist, toggleWishlist } = useStore();
  const navigate = useNavigate();
  const [color, setColor] = useState(p.colors[0].name);
  const [size, setSize] = useState(p.sizes[0]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"details" | "reviews">("details");
  const [view, setView] = useState(0);
  const category = categoryBySlug(p.category);
  const wished = wishlist.includes(p.id);
  const activeColor = p.colors.find((c) => c.name === color) ?? p.colors[0];
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const views = ["", "🔍", "🧵", "📦"];

  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: category?.name ?? "Shop", to: `/category/${p.category}` }, { label: p.name }]} />
      <div className="pdp">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {views.map((v, i) => (
              <button key={i} type="button" className={i === view ? "is-selected" : ""} aria-label={`View ${i + 1}`} aria-pressed={i === view} onClick={() => setView(i)}>
                <Art emoji={v || p.emoji} tone={i === 0 ? activeColor.tone : p.tone} size="sm" />
              </button>
            ))}
          </div>
          <Art emoji={views[view] || p.emoji} tone={view === 0 ? activeColor.tone : p.tone} size="lg" />
        </div>
        <div className="pdp__info">
          <p className="muted">{p.brand}</p>
          <h1>{p.name}</h1>
          <div className="row"><Rating value={p.rating} count={p.reviews} /><span className="muted">{p.reviews} reviews</span></div>
          <Price product={p} large />
          <p className="muted">Inclusive of all taxes. Free delivery over ₹1,999.</p>

          <div className="pdp__opt">
            <span className="pdp__label">Color: <strong>{color}</strong></span>
            <div className="swatch-row">{p.colors.map((c) => <Swatch key={c.name} tone={c.tone} label={c.name} selected={c.name === color} onClick={() => setColor(c.name)} />)}</div>
          </div>
          <div className="pdp__opt">
            <span className="pdp__label">Size: <strong>{size}</strong></span>
            <div className="size-row">{p.sizes.map((s) => <button key={s} type="button" className={`size${s === size ? " is-selected" : ""}`} aria-pressed={s === size} onClick={() => setSize(s)}>{s}</button>)}</div>
          </div>
          <div className="pdp__opt"><span className="pdp__label">Quantity</span><QtyStepper value={qty} onChange={setQty} label="Quantity" /></div>

          <div className="pdp__actions">
            <Button size="lg" intent="primary" onClick={() => add(p.id, { color, size, qty })} leadingIcon={<Icon name="cart" size={18} />}>Add to Cart</Button>
            <Button size="lg" variant="outline" intent="primary" onClick={() => { add(p.id, { color, size, qty }); navigate("/cart"); }}>Buy Now</Button>
            <Button size="lg" variant="outline" iconOnly aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWishlist(p.id)} leadingIcon={<Icon name="heart" size={18} filled={wished} />} />
          </div>
          <ul className="pdp__perks">
            <li><Icon name="truck" size={16} />Delivery in 3–5 days</li>
            <li><Icon name="refresh" size={16} />7 day easy returns</li>
            <li><Icon name="shield" size={16} />Secure checkout</li>
          </ul>
        </div>
      </div>

      <section className="card">
        <div className="tabs" role="tablist" aria-label="Product information">
          <button type="button" role="tab" id="tab-details" aria-selected={tab === "details"} aria-controls="panel-details" onClick={() => setTab("details")}>Details</button>
          <button type="button" role="tab" id="tab-reviews" aria-selected={tab === "reviews"} aria-controls="panel-reviews" onClick={() => setTab("reviews")}>Reviews ({p.reviews})</button>
        </div>
        {tab === "details" ? (
          <div id="panel-details" role="tabpanel" aria-labelledby="tab-details" className="stack">
            <p>{p.description}</p>
            <ul className="bullets">{p.details.map((d) => <li key={d}><Icon name="check" size={16} />{d}</li>)}</ul>
          </div>
        ) : (
          <div id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" className="stack">
            {reviewers.map((r) => (
              <article key={r.name} className="review">
                <div className="row"><strong>{r.name}</strong><Rating value={r.rating} /><span className="muted">{r.date}</span></div>
                <p>{r.text}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section>
          <SectionHead title="You may also like" to={`/category/${p.category}`} />
          <div className="grid">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div>
        </section>
      )}
    </div>
  );
}

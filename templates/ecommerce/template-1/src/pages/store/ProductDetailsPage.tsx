import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, Input, Text } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Icon";
import { Breadcrumbs, SectionTitle } from "../../components/common/PageHeader";
import { QuantityStepper } from "../../components/common/QuantityStepper";
import { Tabs } from "../../components/common/Tabs";
import { useToast } from "../../components/common/Toast";
import { ProductRow } from "../../components/home/ProductRow";
import { PriceDisplay } from "../../components/product/PriceDisplay";
import { ProductGallery } from "../../components/product/ProductGallery";
import { Rating } from "../../components/product/Rating";
import { ReviewCard } from "../../components/product/ReviewCard";
import { WishlistButton } from "../../components/product/WishlistButton";
import { categoryById } from "../../data/categories";
import { offers } from "../../data/content";
import { discountPct, productById, products } from "../../data/products";
import { formatPrice } from "../../hooks/format";
import { useCart } from "../../hooks/useCart";

export function ProductDetailsPage() {
  const { id = "" } = useParams();
  const product = productById(id);
  if (!product) {
    return <EmptyState icon="search" title="Product not found" text="It may have been removed." action={<Link to="/products"><Button intent="primary">Browse products</Button></Link>} />;
  }
  // key resets the chosen variant when navigating between products.
  return <Details key={product.id} id={product.id} />;
}

const deliveryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 4);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
};

function Details({ id }: { id: string }) {
  const p = productById(id)!;
  const { addToCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [color, setColor] = useState(p.colors[0]);
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const cat = categoryById(p.category);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id);
  const more = related.length >= 3 ? related : products.filter((x) => x.id !== p.id).slice(0, 8);

  const add = (goToCart: boolean) => {
    if (p.sizes.length > 0 && !size) { setSizeError(true); document.getElementById("size-options")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    addToCart(p.id, { qty, color, size });
    if (goToCart) navigate("/cart");
    else toast.show(`${p.name} added to cart`);
  };
  const checkPin = () => {
    if (/^\d{6}$/.test(pin)) setPinMsg({ ok: true, text: `Delivery by ${deliveryDate()} · Free delivery` });
    else setPinMsg({ ok: false, text: "Enter a valid 6 digit pincode." });
  };

  const ratingBars = [5, 4, 3, 2, 1].map((n, i) => ({ n, pct: [62, 24, 8, 4, 2][i] }));
  const low = p.stock <= 10;

  return (
    <>
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: cat?.name ?? "Products", to: `/products?category=${p.category}` }, { label: p.name }]} />
      <div className="pdp">
        <div className="pdp__media"><ProductGallery product={p} /></div>

        <div className="pdp__info">
          <Link to={`/search?q=${encodeURIComponent(p.brand)}`} className="pdp__brand">{p.brand}</Link>
          <Text as="h1" size="3xl" weight="bold">{p.name}</Text>
          <div className="pdp__rate">
            <span className="pdp__score"><Rating value={p.rating} size={14} /></span>
            <a href="#reviews">{p.reviewCount.toLocaleString("en-IN")} ratings</a>
            <span className="pdp__stock" data-low={low}>{low ? `Only ${p.stock} left` : "In stock"}</span>
          </div>

          <div className="pdp__price">
            <PriceDisplay price={p.price} mrp={p.mrp} size="lg" />
            <p>Inclusive of all taxes. You save <strong>{formatPrice(p.mrp - p.price)}</strong> ({discountPct(p)}%).</p>
          </div>

          <section className="pdp__offers" aria-label="Available offers">
            <h2><Icon name="tag" size={18} /> Available offers</h2>
            <ul>{offers.slice(0, 3).map((o) => <li key={o.id}><strong>{o.code}</strong> {o.title}. {o.text}</li>)}</ul>
          </section>

          {p.colors.length > 0 && (
            <fieldset className="option">
              <legend>Color: <strong>{color}</strong></legend>
              <div className="option__list" role="radiogroup" aria-label="Color">
                {p.colors.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} title={c} className={`color-dot${color === c ? " is-active" : ""}`} data-color={c.toLowerCase()} onClick={() => setColor(c)} />
                ))}
              </div>
            </fieldset>
          )}
          {p.sizes.length > 0 && (
            <fieldset className="option" id="size-options">
              <legend>Size{size ? <>: <strong>{size}</strong></> : null}</legend>
              <div className="option__list" role="radiogroup" aria-label="Size">
                {p.sizes.map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={size === s} className={`size-btn${size === s ? " is-active" : ""}`} onClick={() => { setSize(s); setSizeError(false); }}>{s}</button>
                ))}
              </div>
              {sizeError && <p className="field-error" role="alert">Please select a size.</p>}
            </fieldset>
          )}

          <div className="pdp__delivery">
            <label htmlFor="pin"><Icon name="pin" size={16} /> Check delivery</label>
            <div className="pdp__pin">
              <Input id="pin" size="sm" inputMode="numeric" maxLength={6} placeholder="Enter pincode" value={pin} isInvalid={pinMsg ? !pinMsg.ok : false} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
              <Button variant="outline" intent="primary" size="sm" onClick={checkPin}>Check</Button>
            </div>
            {pinMsg && <p className={`pdp__pin-msg ${pinMsg.ok ? "is-ok" : "is-error"}`} role="status">{pinMsg.text}</p>}
          </div>

          <div className="pdp__buy">
            <QuantityStepper value={qty} onChange={setQty} />
            <Button size="lg" intent="primary" onClick={() => add(false)} leadingIcon={<Icon name="cart" size={18} />}>Add to Cart</Button>
            <Button size="lg" variant="outline" intent="primary" onClick={() => add(true)}>Buy Now</Button>
            <WishlistButton productId={p.id} name={p.name} variant="full" />
          </div>

          <ul className="pdp__trust">
            <li><Icon name="truck" size={20} /><span>Free delivery</span></li>
            <li><Icon name="refresh" size={20} /><span>7 day returns</span></li>
            <li><Icon name="shield" size={20} /><span>1 year warranty</span></li>
            <li><Icon name="lock" size={20} /><span>Secure payment</span></li>
          </ul>
          <ul className="pdp__highlights">{p.highlights.map((h) => <li key={h}><Icon name="check" size={16} />{h}</li>)}</ul>
        </div>
      </div>

      <Tabs
        items={[
          { id: "desc", label: "Description", content: <Text as="p" color="secondary">{p.description}</Text> },
          { id: "specs", label: "Specifications", content: <dl className="specs">{Object.entries(p.specs).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> },
          {
            id: "reviews", label: `Reviews (${p.reviewCount.toLocaleString("en-IN")})`,
            content: (
              <div className="reviews" id="reviews">
                <div className="reviews__summary">
                  <strong className="reviews__score">{p.rating.toFixed(1)}</strong>
                  <Rating value={p.rating} size={18} />
                  <ul className="reviews__bars" aria-label="Rating breakdown">
                    {ratingBars.map((b) => <li key={b.n}><span>{b.n}★</span><progress max={100} value={b.pct} aria-label={`${b.n} star`} /></li>)}
                  </ul>
                </div>
                <div className="reviews__list">{p.reviews.map((r) => <ReviewCard key={r.id} review={r} />)}</div>
              </div>
            ),
          },
        ]}
      />

      <section>
        <SectionTitle title="Customers also viewed" to={`/products?category=${p.category}`} />
        <ProductRow products={more} label="Related products" />
      </section>

      <div className="pdp-bar" role="region" aria-label="Quick buy">
        <div><strong>{formatPrice(p.price)}</strong><s>{formatPrice(p.mrp)}</s></div>
        <Button intent="primary" size="lg" onClick={() => add(false)} leadingIcon={<Icon name="cart" size={18} />}>Add to Cart</Button>
      </div>
    </>
  );
}

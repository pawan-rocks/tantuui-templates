import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { Art, Breadcrumb, QtyStepper } from "../components/ui";
import { inr } from "../data/catalog";
import { FREE_SHIPPING_ABOVE, useStore } from "../hooks/useStore";

export function OrderSummary({ cta, extra = 0 }: { cta?: { label: string; onClick: () => void }; extra?: number }) {
  const { subtotal, discount, shipping: base, total: baseTotal, coupon } = useStore();
  const shipping = base + extra;
  const total = baseTotal + extra;
  return (
    <div className="card summary">
      <h2>Order Summary</h2>
      <dl className="kv">
        <div><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
        <div><dt>Discount{coupon ? ` (${coupon})` : ""}</dt><dd className={discount ? "text-success" : ""}>{discount ? `-${inr(discount)}` : "₹0"}</dd></div>
        <div><dt>Shipping</dt><dd className={shipping === 0 ? "text-success" : ""}>{shipping === 0 ? "Free" : inr(shipping)}</dd></div>
        <div className="kv__total"><dt>Total</dt><dd>{inr(total)}</dd></div>
      </dl>
      {cta && <Button size="lg" intent="primary" fullWidth onClick={cta.onClick}>{cta.label}</Button>}
    </div>
  );
}

export function CartPage() {
  const { lines, count, setQty, remove, applyCoupon, coupon, subtotal, discount } = useStore();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const away = Math.max(0, FREE_SHIPPING_ABOVE - (subtotal - discount));

  if (lines.length === 0) {
    return (
      <div className="container"><div className="empty"><Icon name="cart" size={44} /><h1>Your cart is empty</h1><p>Add something you love and it will show up here.</p><Button intent="primary" onClick={() => navigate("/category/electronics")}>Start shopping</Button></div></div>
    );
  }
  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Cart" }]} />
      <h1>Your Cart <span className="muted">({count} {count === 1 ? "item" : "items"})</span></h1>
      <div className="two-col">
        <div className="stack">
          <p className="ship-note"><Icon name="truck" size={16} />{away > 0 ? `Add ${inr(away)} more for free delivery.` : "You have unlocked free delivery."}</p>
          {lines.map((l, i) => (
            <article key={`${l.productId}-${l.color}-${l.size}`} className="line card">
              <Link to={`/product/${l.productId}`} aria-label={l.product.name}><Art emoji={l.product.emoji} tone={l.product.tone} size="sm" /></Link>
              <div className="line__info">
                <h2><Link to={`/product/${l.productId}`}>{l.product.name}</Link></h2>
                <p className="muted">{l.color} · {l.size}</p>
                <strong>{inr(l.product.price)}</strong>
              </div>
              <QtyStepper value={l.qty} onChange={(n) => setQty(i, n)} label={`Quantity for ${l.product.name}`} />
              <strong className="line__total">{inr(l.lineTotal)}</strong>
              <Button variant="plain" intent="danger" size="sm" iconOnly aria-label={`Remove ${l.product.name}`} onClick={() => remove(i)} leadingIcon={<Icon name="trash" size={18} />} />
            </article>
          ))}
          <form className="card coupon" onSubmit={(e) => { e.preventDefault(); setError(!applyCoupon(code)); }}>
            <Input size="md" aria-label="Coupon code" placeholder="Coupon code (try MARKET10)" value={code} isInvalid={error} onChange={(e) => { setCode(e.target.value); setError(false); }} leadingIcon={<Icon name="tag" size={16} />} />
            <Button type="submit" variant="outline" intent="primary">Apply</Button>
            {coupon && !error && <p className="text-success">Coupon {coupon} applied.</p>}
            {error && <p className="field-error" role="alert">That code is not valid.</p>}
          </form>
        </div>
        <OrderSummary cta={{ label: "Proceed to Checkout", onClick: () => navigate("/checkout") }} />
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { Text } from "@tantuui/react";
import { formatPrice } from "../../hooks/format";
import { useCart } from "../../hooks/useCart";
import { ProductArt } from "../product/ProductArt";

export function OrderSummary({ shipping = 0, items = false, children }: { shipping?: number; items?: boolean; children?: ReactNode }) {
  const { subtotal, discount, savings, count, lines } = useCart();
  const total = subtotal - discount + shipping;
  return (
    <aside className="summary" aria-label="Order summary">
      <Text as="h2" size="lg" weight="bold">Order Summary</Text>
      {items && (
        <ul className="summary__items">
          {lines.map((l) => (
            <li key={`${l.productId}-${l.color}-${l.size}`}>
              <ProductArt emoji={l.product.emoji} tone={l.product.tone} src={l.product.image} size="sm" />
              <span>{l.product.name}<small>Qty {l.qty}</small></span>
              <strong>{formatPrice(l.lineTotal)}</strong>
            </li>
          ))}
        </ul>
      )}
      <dl className="summary__rows">
        <div><dt>Subtotal ({count} item{count === 1 ? "" : "s"})</dt><dd>{formatPrice(subtotal)}</dd></div>
        {discount > 0 && <div className="is-good"><dt>Coupon discount</dt><dd>−{formatPrice(discount)}</dd></div>}
        <div><dt>Shipping</dt><dd className={shipping === 0 ? "is-good" : undefined}>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
        <div className="summary__total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
      </dl>
      {savings + discount > 0 && <p className="summary__saved">You save {formatPrice(savings + discount)} on this order</p>}
      {children}
    </aside>
  );
}

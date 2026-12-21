import { Link, useNavigate } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { AddressCard } from "../../components/checkout/AddressCard";
import { addresses, paymentMethods, shippingOptions } from "../../data/account";
import { formatPrice } from "../../hooks/format";
import { useCart } from "../../hooks/useCart";
import { ProductArt } from "../../components/product/ProductArt";
import { CheckoutFrame, CheckoutSummary } from "./shared";

export function ReviewPage() {
  const { lines, checkout, subtotal, discount, clearCart } = useCart();
  const navigate = useNavigate();
  const address = addresses.find((a) => a.id === checkout.addressId) ?? addresses[0];
  const ship = shippingOptions.find((s) => s.id === checkout.shippingId) ?? shippingOptions[0];
  const pay = paymentMethods.find((m) => m.id === checkout.paymentId) ?? paymentMethods[0];

  const place = () => {
    const orderId = `TS${100000 + Math.floor(Math.random() * 900000)}`;
    const total = subtotal - discount + ship.price;
    clearCart();
    navigate("/checkout/confirmation", { state: { orderId, total } });
  };

  return (
    <CheckoutFrame summary={<CheckoutSummary><Button fullWidth size="lg" intent="primary" onClick={place}>Place Order</Button></CheckoutSummary>}>
      <Text as="h1" size="2xl" weight="bold">Review Your Order</Text>
      <div className="card">
        <div className="card__head"><Text as="h2" weight="bold">Deliver to</Text><Link to="/checkout/address">Change</Link></div>
        <AddressCard address={address} />
      </div>
      <div className="card">
        <div className="card__head"><Text as="h2" weight="bold">Delivery &amp; payment</Text><Link to="/checkout/shipping">Change</Link></div>
        <p>{ship.title}: {ship.eta} ({ship.price === 0 ? "Free" : formatPrice(ship.price)})</p>
        <p>{pay.title}</p>
      </div>
      <div className="card">
        <Text as="h2" weight="bold">Items ({lines.length})</Text>
        <ul className="review-items">
          {lines.map((l) => (
            <li key={`${l.productId}-${l.color}-${l.size}`}>
              <ProductArt emoji={l.product.emoji} tone={l.product.tone} src={l.product.image} size="sm" />
              <div><strong>{l.product.name}</strong><small>Qty {l.qty}{l.size ? ` · Size ${l.size}` : ""}</small></div>
              <span>{formatPrice(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="step-actions"><Button variant="plain" onClick={() => navigate("/checkout/payment")}>Back</Button></div>
    </CheckoutFrame>
  );
}

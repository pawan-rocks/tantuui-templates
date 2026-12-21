import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { OrderSummary } from "../../components/cart/OrderSummary";
import { EmptyState } from "../../components/common/EmptyState";
import { shippingOptions } from "../../data/account";
import { useCart } from "../../hooks/useCart";

/** Two columns: step content on the left, live order summary on the right. */
export function CheckoutFrame({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  const { lines } = useCart();
  if (lines.length === 0) {
    return <EmptyState icon="cart" title="Your cart is empty" text="Add items before checking out." action={<Link to="/products"><Button intent="primary">Start shopping</Button></Link>} />;
  }
  return (
    <div className="two-col">
      <section className="stack">{children}</section>
      {summary}
    </div>
  );
}

export function CheckoutSummary({ children }: { children?: ReactNode }) {
  const { checkout } = useCart();
  const ship = shippingOptions.find((s) => s.id === checkout.shippingId)?.price ?? 0;
  return <OrderSummary shipping={ship} items>{children}</OrderSummary>;
}

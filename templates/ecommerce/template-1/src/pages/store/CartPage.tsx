import { Link, useNavigate } from "react-router-dom";
import { Button } from "@tantuui/react";
import { CartItem } from "../../components/cart/CartItem";
import { CouponInput } from "../../components/cart/CouponInput";
import { OrderSummary } from "../../components/cart/OrderSummary";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";
import { useToast } from "../../components/common/Toast";
import { ProductRow } from "../../components/home/ProductRow";
import { Icon } from "../../components/common/Icon";
import { SectionTitle } from "../../components/common/PageHeader";
import { products } from "../../data/products";
import { formatPrice } from "../../hooks/format";
import { useCart } from "../../hooks/useCart";

const FREE_SHIPPING = 999;

export function CartPage() {
  const { lines, count, subtotal, setQty, removeLine, wishlist, toggleWishlist } = useCart();
  const navigate = useNavigate();
  const toast = useToast();

  if (lines.length === 0) {
    return <EmptyState icon="cart" title="Your cart is empty" text="Add a few things you love and they will show up here." action={<Link to="/products"><Button intent="primary">Start shopping</Button></Link>} />;
  }
  return (
    <div className="page-narrow">
      <PageHeader title={`My Cart (${count} item${count === 1 ? "" : "s"})`} crumbs={[{ label: "Home", to: "/" }, { label: "Cart" }]} />
      <div className={`ship-bar${subtotal >= FREE_SHIPPING ? " is-done" : ""}`}>
        <Icon name="truck" size={20} />
        <div>
          <p>{subtotal >= FREE_SHIPPING ? <>You have unlocked <strong>free delivery</strong> on this order.</> : <>Add <strong>{formatPrice(FREE_SHIPPING - subtotal)}</strong> more for free delivery.</>}</p>
          <progress max={FREE_SHIPPING} value={Math.min(subtotal, FREE_SHIPPING)} aria-label="Progress to free delivery" />
        </div>
      </div>
      <div className="two-col">
        <section className="stack" aria-label="Cart items">
          {lines.map((l, i) => (
            <CartItem
              key={`${l.productId}-${l.color}-${l.size}`}
              line={l}
              onQty={(q) => setQty(i, q)}
              onRemove={() => { removeLine(i); toast.show("Item removed", "info"); }}
              onMoveToWishlist={() => { if (!wishlist.includes(l.productId)) toggleWishlist(l.productId); removeLine(i); toast.show("Moved to wishlist", "info"); }}
            />
          ))}
        </section>
        <div className="stack">
          <div className="card"><CouponInput /></div>
          <OrderSummary>
            <Button fullWidth size="lg" intent="primary" onClick={() => navigate("/checkout/address")}>Proceed to Checkout</Button>
          </OrderSummary>
        </div>
      </div>
      <section>
        <SectionTitle title="Recommended for you" to="/products?sort=popular" />
        <ProductRow products={products.filter((p) => !lines.some((l) => l.productId === p.id)).slice(0, 8)} label="Recommended" />
      </section>
    </div>
  );
}

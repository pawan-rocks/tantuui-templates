import { Link, useParams } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { AddressCard } from "../../components/checkout/AddressCard";
import { EmptyState } from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Icon";
import { OrderStatus } from "../../components/common/OrderStatus";
import { OrderTimeline } from "../../components/common/OrderTimeline";
import { PageHeader } from "../../components/common/PageHeader";
import { ProductArt } from "../../components/product/ProductArt";
import { addresses, orders } from "../../data/account";
import { productById } from "../../data/products";
import { formatPrice } from "../../hooks/format";

export function OrderDetailsPage() {
  const { id = "" } = useParams();
  const order = orders.find((o) => o.id === id);
  if (!order) return <EmptyState icon="package" title="Order not found" action={<Link to="/account/orders"><Button intent="primary">Back to orders</Button></Link>} />;
  const address = addresses.find((a) => a.id === order.addressId) ?? addresses[0];
  const canReturn = order.state === "delivered";
  const canCancel = order.state === "placed" || order.state === "shipped" || order.state === "out-for-delivery";
  return (
    <>
      <PageHeader
        title={<>Order #{order.id} <OrderStatus state={order.state} /></>}
        description={`Placed on ${order.date}`}
        crumbs={[{ label: "Home", to: "/" }, { label: "Orders", to: "/account/orders" }, { label: `#${order.id}` }]}
        actions={
          <>
            <Button variant="outline" leadingIcon={<Icon name="download" size={16} />}>Invoice</Button>
            <Link to={`/account/tracking/${order.id}`}><Button intent="primary" leadingIcon={<Icon name="truck" size={16} />}>Track</Button></Link>
          </>
        }
      />
      <div className="two-col">
        <div className="stack">
          <section className="card" aria-label="Items">
            <Text as="h2" weight="bold">Items</Text>
            <ul className="review-items">
              {order.items.map((i) => {
                const p = productById(i.productId);
                if (!p) return null;
                return (
                  <li key={i.productId}>
                    <ProductArt emoji={p.emoji} tone={p.tone} src={p.image} size="sm" />
                    <div><Link to={`/products/${p.id}`}><strong>{p.name}</strong></Link><small>Qty {i.qty}</small></div>
                    <span>{formatPrice(p.price * i.qty)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="card"><Text as="h2" weight="bold">Delivery address</Text><AddressCard address={address} /></section>
          <div className="step-actions">
            {canReturn && <Link to="/account/returns"><Button variant="outline">Return items</Button></Link>}
            {canCancel && <Button variant="outline" intent="danger">Cancel order</Button>}
          </div>
        </div>
        <div className="stack">
          <section className="summary"><Text as="h2" weight="bold" size="lg">Payment</Text>
            <dl className="summary__rows">
              <div><dt>Method</dt><dd>{order.paymentTitle}</dd></div>
              <div className="summary__total"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </section>
          <section className="card"><Text as="h2" weight="bold">Status</Text><OrderTimeline steps={order.steps} current={order.currentStep} /></section>
        </div>
      </div>
    </>
  );
}

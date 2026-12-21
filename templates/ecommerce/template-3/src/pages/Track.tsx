import { Link, useParams } from "react-router-dom";
import { Button } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { Art, Breadcrumb } from "../components/ui";
import { inr, orderById, productById, type OrderRecord } from "../data/catalog";
import { useStore } from "../hooks/useStore";

/** Builds a tracking record for an order placed in this session. */
function freshOrder(id: string, total: number, address: string, placedAt: string): OrderRecord {
  return {
    id, date: placedAt, status: "Placed", total, items: ["macbook-air-m3"], eta: "Arriving in 3–5 days",
    steps: [
      { label: "Order Placed", at: placedAt, note: `We will deliver to ${address}.`, done: true },
      { label: "Packed", at: "Pending", note: "The seller is preparing your package.", done: false },
      { label: "Out for Delivery", at: "Pending", note: "Your package will be with the delivery partner.", done: false },
      { label: "Delivered", at: "Pending", note: "Expected in 3–5 days.", done: false },
    ],
  };
}

export function TrackPage() {
  const { id = "" } = useParams();
  const { lastOrder } = useStore();
  const decoded = decodeURIComponent(id);
  const order = decoded === "latest"
    ? (lastOrder ? freshOrder(lastOrder.id, lastOrder.total, lastOrder.address, lastOrder.placedAt) : undefined)
    : orderById(decoded);

  if (!order) {
    return <div className="container"><div className="empty"><Icon name="package" size={44} /><h1>Order not found</h1><Link to="/account/orders">Go to my orders</Link></div></div>;
  }
  const currentIdx = order.steps.reduce((n, s, i) => (s.done ? i : n), 0);
  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "My Orders", to: "/account/orders" }, { label: "Track Order" }]} />
      <div className="two-col">
        <section className="card stack" aria-labelledby="track-title">
          <div className="order__head">
            <div><p className="muted">Track your order</p><h1 id="track-title">Order {order.id}</h1><p className="muted">Placed {order.date}</p></div>
            <span className={`status status--${order.status === "Delivered" ? "ok" : order.status === "Returned" ? "warn" : "info"}`}>{order.status}</span>
          </div>
          <p className="track-eta"><Icon name="truck" size={18} />{order.eta}</p>
          <ol className="timeline">
            {order.steps.map((s, i) => (
              <li key={s.label} className={s.done ? (i === currentIdx ? "is-current" : "is-done") : ""} aria-current={i === currentIdx ? "step" : undefined}>
                <span className="timeline__dot">{s.done && <Icon name="check" size={12} />}</span>
                <div><strong>{s.label}</strong><p className="muted">{s.at}</p><p>{s.note}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <aside className="card stack summary">
          <h2>Items in this order</h2>
          {order.items.map((pid) => { const p = productById(pid); return p ? <Link key={pid} to={`/product/${pid}`} className="order__item"><Art emoji={p.emoji} tone={p.tone} size="sm" /><span>{p.name}<br /><strong>{inr(p.price)}</strong></span></Link> : null; })}
          <dl className="kv"><div className="kv__total"><dt>Order total</dt><dd>{inr(order.total)}</dd></div></dl>
          <Button variant="outline" intent="primary" fullWidth leadingIcon={<Icon name="download" size={16} />}>Download invoice</Button>
          {order.status === "Delivered" && <Link className="btn-link" to="/account/returns">Return or replace</Link>}
          <Link className="btn-link" to="/">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}

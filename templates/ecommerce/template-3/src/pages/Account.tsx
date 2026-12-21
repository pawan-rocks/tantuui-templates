import { useState } from "react";
import { Link, NavLink, Navigate, useNavigate, useParams } from "react-router-dom";
import { Button, FormField, Input, Pill, Switch } from "@tantuui/react";
import { Icon, type IconName } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { Art, Breadcrumb } from "../components/ui";
import { addresses, inr, orders, productById, products } from "../data/catalog";
import { useStore } from "../hooks/useStore";

const TABS: { slug: string; label: string; icon: IconName }[] = [
  { slug: "orders", label: "My Orders", icon: "package" },
  { slug: "returns", label: "Returns & Refunds", icon: "refresh" },
  { slug: "wishlist", label: "Wishlist", icon: "heart" },
  { slug: "addresses", label: "Addresses", icon: "pin" },
  { slug: "payments", label: "Payment Methods", icon: "card" },
  { slug: "settings", label: "Settings", icon: "settings" },
];
const intentFor = (s: string) => (s === "Delivered" ? "success" : s === "Returned" ? "warning" : "info");

function Orders() {
  const { lastOrder } = useStore();
  return (
    <div className="stack">
      <h1>My Orders</h1>
      {lastOrder && (
        <article className="card order order--new">
          <div className="order__head"><div><strong>{lastOrder.id}</strong><p className="muted">Placed {lastOrder.placedAt} · {lastOrder.count} items · {inr(lastOrder.total)}</p></div><Pill label="Placed" intent="info" variant="subtle" size="sm" /></div>
          <Link className="btn-link" to="/track/latest">Track order</Link>
        </article>
      )}
      {orders.map((o) => (
        <article key={o.id} className="card order">
          <div className="order__head"><div><strong>{o.id}</strong><p className="muted">Placed {o.date} · {o.eta}</p></div><Pill label={o.status} intent={intentFor(o.status)} variant="subtle" size="sm" /></div>
          <div className="order__items">
            {o.items.map((id) => { const p = productById(id); return p ? <Link key={id} to={`/product/${id}`} className="order__item"><Art emoji={p.emoji} tone={p.tone} size="sm" /><span>{p.name}</span></Link> : null; })}
            <strong className="order__total">{inr(o.total)}</strong>
          </div>
          <div className="row"><Link className="btn-link btn-link--primary" to={`/track/${encodeURIComponent(o.id)}`}>Track order</Link>{o.status === "Delivered" && <Link className="btn-link" to="/account/returns">Return item</Link>}</div>
        </article>
      ))}
    </div>
  );
}

const returns = [
  { id: "RT-5521", item: "running-shoes", reason: "Size too small", status: "Refunded", amount: 10999, date: "20 Sep 2025" },
  { id: "RT-5602", item: "sony-headphones", reason: "Return requested", status: "Pickup scheduled", amount: 26990, date: "Today" },
];
function Returns() {
  const [requested, setRequested] = useState(false);
  return (
    <div className="stack">
      <h1>Returns &amp; Refunds</h1>
      {returns.map((r) => { const p = productById(r.item); return (
        <article key={r.id} className="card order">
          <div className="order__head"><div><strong>{r.id}</strong><p className="muted">{r.reason} · {r.date}</p></div><Pill label={r.status} intent={r.status === "Refunded" ? "success" : "warning"} variant="subtle" size="sm" /></div>
          {p && <div className="order__items"><span className="order__item"><Art emoji={p.emoji} tone={p.tone} size="sm" /><span>{p.name}</span></span><strong className="order__total">{inr(r.amount)}</strong></div>}
        </article>
      ); })}
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); setRequested(true); }}>
        <h2>Start a new return</h2>
        <div className="form-grid">
          <FormField label="Order ID" htmlFor="r-order"><Input id="r-order" defaultValue="#TM101870" /></FormField>
          <FormField label="Reason" htmlFor="r-reason"><Input id="r-reason" placeholder="Tell us what went wrong" required /></FormField>
        </div>
        <div className="row"><Button type="submit" intent="primary">Request return</Button>{requested && <span className="text-success" role="status">Return requested. We will email pickup details.</span>}</div>
      </form>
    </div>
  );
}

function Wishlist() {
  const { wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));
  return (
    <div className="stack"><h1>Wishlist</h1>
      {items.length === 0 ? <div className="empty"><Icon name="heart" size={40} /><p>Tap the heart on any product to save it here.</p><Link to="/category/all">Browse products</Link></div> : <div className="grid grid--3">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  );
}

function Addresses() {
  return (
    <div className="stack"><h1>Addresses</h1>
      <div className="card-grid">{addresses.map((a, i) => (
        <article key={a.id} className="card"><div className="order__head"><strong>{a.label}</strong>{i === 0 && <Pill label="Default" intent="primary" variant="subtle" size="xs" />}</div><p>{a.name}</p><p className="muted">{a.line}</p><p className="muted">{a.phone}</p></article>
      ))}</div>
    </div>
  );
}

function Payments() {
  return (
    <div className="stack"><h1>Payment Methods</h1>
      <div className="card-grid">
        <article className="card"><div className="order__head"><strong>Visa •••• 4242</strong><Pill label="Default" intent="primary" variant="subtle" size="xs" /></div><p className="muted">Expires 08/28</p></article>
        <article className="card"><strong>UPI</strong><p className="muted">rohan@okbank</p></article>
      </div>
    </div>
  );
}

function Settings() {
  const [saved, setSaved] = useState(false);
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
      <h1>Settings</h1>
      <div className="card form-grid">
        <FormField label="Full name" htmlFor="s-name"><Input id="s-name" defaultValue="Rohan Mehta" autoComplete="name" /></FormField>
        <FormField label="Email" htmlFor="s-email"><Input id="s-email" type="email" defaultValue="rohan@example.com" autoComplete="email" /></FormField>
        <FormField label="Mobile" htmlFor="s-phone"><Input id="s-phone" type="tel" defaultValue="+91 98100 12345" autoComplete="tel" /></FormField>
        <div className="form-grid__full stack"><Switch size="sm" label="Order and delivery updates" defaultChecked /><Switch size="sm" label="Deals and offers" /></div>
      </div>
      <div className="row"><Button type="submit" intent="primary">Save changes</Button>{saved && <span className="text-success" role="status">Saved.</span>}</div>
    </form>
  );
}

export function AccountPage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  if (!TABS.some((t) => t.slug === tab)) return <Navigate to="/account/orders" replace />;
  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "My Account" }]} />
      <div className="account">
        <aside className="card account__nav" aria-label="Account">
          <div className="account__me"><span className="avatar" aria-hidden="true">R</span><div><strong>Rohan Mehta</strong><p className="muted">rohan@example.com</p></div></div>
          <nav>
            {TABS.map((t) => <NavLink key={t.slug} to={`/account/${t.slug}`}><Icon name={t.icon} size={18} />{t.label}</NavLink>)}
            <button type="button" onClick={() => navigate("/")}><Icon name="logout" size={18} />Logout</button>
          </nav>
        </aside>
        <section>
          {tab === "orders" && <Orders />}{tab === "returns" && <Returns />}{tab === "wishlist" && <Wishlist />}
          {tab === "addresses" && <Addresses />}{tab === "payments" && <Payments />}{tab === "settings" && <Settings />}
        </section>
      </div>
    </div>
  );
}

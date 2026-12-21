import { useState } from "react";
import { Link, NavLink, Navigate, useNavigate, useParams } from "react-router-dom";
import { Button, FormField, Input, Pill, Switch } from "@tantuui/react";
import { Icon, type IconName } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { Art, Breadcrumb } from "../components/ui";
import { addresses, inr, productById, sampleOrders, products } from "../data/catalog";
import { useStore } from "../hooks/useStore";

const TABS: { slug: string; label: string; icon: IconName }[] = [
  { slug: "orders", label: "My Orders", icon: "package" },
  { slug: "wishlist", label: "Wishlist", icon: "heart" },
  { slug: "addresses", label: "Addresses", icon: "pin" },
  { slug: "profile", label: "Profile Settings", icon: "settings" },
];

function Orders() {
  const { lastOrder } = useStore();
  return (
    <div className="stack">
      <h1>My Orders</h1>
      {lastOrder && (
        <article className="card order order--new">
          <div className="order__head"><strong>{lastOrder.id}</strong><Pill label="Processing" intent="info" variant="subtle" size="sm" /></div>
          <p className="muted">Placed {lastOrder.placedAt} · {lastOrder.count} items · {inr(lastOrder.total)}</p>
        </article>
      )}
      {sampleOrders.map((o) => (
        <article key={o.id} className="card order">
          <div className="order__head">
            <div><strong>{o.id}</strong><p className="muted">Placed {o.date}</p></div>
            <Pill label={o.status} intent={o.status === "Delivered" ? "success" : "info"} variant="subtle" size="sm" />
          </div>
          <div className="order__items">
            {o.items.map((id) => { const p = productById(id); return p ? <Link key={id} to={`/product/${id}`} className="order__item"><Art emoji={p.emoji} tone={p.tone} size="sm" /><span>{p.name}</span></Link> : null; })}
            <strong className="order__total">{inr(o.total)}</strong>
          </div>
        </article>
      ))}
    </div>
  );
}

function Wishlist() {
  const { wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));
  return (
    <div className="stack">
      <h1>Wishlist</h1>
      {items.length === 0 ? <div className="empty"><Icon name="heart" size={40} /><p>Tap the heart on any product to save it here.</p><Link to="/category/all">Browse products</Link></div> : <div className="grid grid--3">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  );
}

function Addresses() {
  return (
    <div className="stack">
      <h1>Addresses</h1>
      <div className="card-grid">
        {addresses.map((a, i) => (
          <article key={a.id} className="card">
            <div className="order__head"><strong>{a.label}</strong>{i === 0 && <Pill label="Default" intent="primary" variant="subtle" size="xs" />}</div>
            <p>{a.name}</p><p className="muted">{a.line}</p><p className="muted">{a.phone}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function Profile() {
  const [saved, setSaved] = useState(false);
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
      <h1>Profile Settings</h1>
      <div className="card form-grid">
        <FormField label="Full name" htmlFor="p-name"><Input id="p-name" defaultValue="Aisha Sharma" autoComplete="name" /></FormField>
        <FormField label="Email" htmlFor="p-email"><Input id="p-email" type="email" defaultValue="aisha@example.com" autoComplete="email" /></FormField>
        <FormField label="Mobile" htmlFor="p-phone"><Input id="p-phone" type="tel" defaultValue="+91 98765 43210" autoComplete="tel" /></FormField>
        <FormField label="Birthday" htmlFor="p-dob"><Input id="p-dob" type="date" defaultValue="1996-04-12" /></FormField>
        <div className="form-grid__full stack"><Switch size="sm" label="Order updates by email" defaultChecked /><Switch size="sm" label="Offers and new arrivals" /></div>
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
          <div className="account__me"><span className="avatar" aria-hidden="true">A</span><div><strong>Aisha Sharma</strong><p className="muted">aisha@example.com</p></div></div>
          <nav>
            {TABS.map((t) => <NavLink key={t.slug} to={`/account/${t.slug}`}><Icon name={t.icon} size={18} />{t.label}</NavLink>)}
            <button type="button" onClick={() => navigate("/")}><Icon name="logout" size={18} />Logout</button>
          </nav>
        </aside>
        <section>
          {tab === "orders" && <Orders />}
          {tab === "wishlist" && <Wishlist />}
          {tab === "addresses" && <Addresses />}
          {tab === "profile" && <Profile />}
        </section>
      </div>
    </div>
  );
}

import { useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button, Input } from "@tantuui/react";
import { categories } from "../data/catalog";
import { useStore } from "../hooks/useStore";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";
import { Toast } from "./ui";

const SECONDARY = [
  { to: "/category/all?deal=1", label: "Deals" },
  { to: "/category/electronics?sort=rating", label: "Best Sellers" },
  { to: "/category/all?new=1", label: "New Arrivals" },
  { to: "/category/electronics?brand=Apple", label: "Brands" },
  { to: "/account/payments", label: "Gift Cards" },
];

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const [active, setActive] = useState(categories[0].slug);
  const current = categories.find((c) => c.slug === active) ?? categories[0];
  return (
    <div className="mega">
      <ul className="mega__cats" role="list">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link to={`/category/${c.slug}`} className={c.slug === active ? "is-active" : ""} onMouseEnter={() => setActive(c.slug)} onFocus={() => setActive(c.slug)} onClick={onNavigate}>
              <span aria-hidden="true">{c.emoji}</span>{c.name}<Icon name="chevronRight" size={14} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mega__panel">
        <h3>{current.name}</h3>
        <ul>{current.subs.map((s) => <li key={s}><Link to={`/category/${current.slug}?sub=${encodeURIComponent(s)}`} onClick={onNavigate}>{s}</Link></li>)}</ul>
        <Link to={`/category/${current.slug}`} className="mega__all" onClick={onNavigate}>Shop all {current.name} <Icon name="chevronRight" size={14} /></Link>
      </div>
    </div>
  );
}

function Header() {
  const { count } = useStore();
  const { mode, toggle } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/category/all?q=${encodeURIComponent(query.trim())}`);
  };
  const close = () => { setMenu(false); setDrawer(false); };
  return (
    <header className="header">
      <div className="header__top container">
        <span><Icon name="pin" size={14} />Deliver to <strong>Noida - 201301</strong></span>
        <span className="header__top-note">Free delivery over ₹999 · Easy 10 day returns</span>
      </div>
      <div className="container header__bar">
        <Button className="header__burger" variant="plain" size="sm" iconOnly aria-label={drawer ? "Close menu" : "Open menu"} aria-expanded={drawer} onClick={() => setDrawer((d) => !d)} leadingIcon={<Icon name={drawer ? "close" : "menu"} size={22} />} />
        <Link to="/" className="logo" onClick={close}><span className="logo__mark">T</span>TantuMarket</Link>
        <form className="header__search" role="search" onSubmit={search}>
          <Input aria-label="Search products, brands and more" placeholder="Search for products, brands and more..." value={query} onChange={(e) => setQuery(e.target.value)} leadingIcon={<Icon name="search" size={16} />} />
          <Button type="submit" intent="primary" iconOnly aria-label="Search" leadingIcon={<Icon name="search" size={18} />} />
        </form>
        <div className="header__actions">
          <Button variant="plain" size="sm" iconOnly aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`} onClick={toggle} leadingIcon={<Icon name={mode === "dark" ? "sun" : "moon"} size={20} />} />
          <Link to="/account/wishlist" className="icon-link header__wish" aria-label="Wishlist"><Icon name="heart" size={20} /></Link>
          <Link to="/account/orders" className="icon-link header__user" aria-label="My account"><Icon name="user" size={20} /></Link>
          <Link to="/cart" className="icon-link" aria-label={`Cart, ${count} items`}><Icon name="cart" size={20} />{count > 0 && <span className="badge">{count}</span>}</Link>
        </div>
      </div>
      <div className="subnav">
        <div className="container subnav__bar">
          <div className="subnav__all" onMouseLeave={() => setMenu(false)}>
            <Button intent="primary" size="sm" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)} onMouseEnter={() => setMenu(true)} leadingIcon={<Icon name="menu" size={16} />}>All Categories</Button>
            {menu && <MegaMenu onNavigate={close} />}
          </div>
          <nav aria-label="Primary">{SECONDARY.map((s) => <NavLink key={s.label} to={s.to}>{s.label}</NavLink>)}</nav>
        </div>
      </div>
      {drawer && (
        <div className="drawer">
          <h2>Categories</h2>
          <ul>{categories.map((c) => <li key={c.slug}><Link to={`/category/${c.slug}`} onClick={close}><span aria-hidden="true">{c.emoji}</span>{c.name}<Icon name="chevronRight" size={14} /></Link></li>)}</ul>
          <ul className="drawer__links">{SECONDARY.map((s) => <li key={s.label}><Link to={s.to} onClick={close}>{s.label}</Link></li>)}</ul>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__perks">
        <span><Icon name="truck" size={20} />Free delivery over ₹999</span>
        <span><Icon name="refresh" size={20} />Easy returns</span>
        <span><Icon name="shield" size={20} />Secure payments</span>
        <span><Icon name="headset" size={20} />24/7 support</span>
      </div>
      <div className="container footer__grid">
        <div><Link to="/" className="logo"><span className="logo__mark">T</span>TantuMarket</Link><p>One marketplace for electronics, fashion, home, grocery and more.</p></div>
        <div><h4>Categories</h4><ul>{categories.slice(0, 5).map((c) => <li key={c.slug}><Link to={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul></div>
        <div><h4>Orders</h4><ul><li><Link to="/account/orders">My orders</Link></li><li><Link to="/track/%23TM102346">Track an order</Link></li><li><Link to="/account/returns">Returns &amp; refunds</Link></li></ul></div>
        <div><h4>Account</h4><ul><li><Link to="/account/addresses">Addresses</Link></li><li><Link to="/account/payments">Payment methods</Link></li><li><Link to="/account/settings">Settings</Link></li></ul></div>
      </div>
      <div className="container footer__legal">© 2025 TantuMarket. All rights reserved.</div>
    </footer>
  );
}

function TabBar() {
  const { count } = useStore();
  const tabs = [
    { to: "/", icon: "home", label: "Home", end: true },
    { to: "/category/electronics", icon: "grid", label: "Categories", end: false },
    { to: "/cart", icon: "cart", label: "Cart", end: false },
    { to: "/account/orders", icon: "package", label: "Orders", end: false },
    { to: "/account/settings", icon: "user", label: "Account", end: false },
  ] as const;
  return (
    <nav className="tabbar" aria-label="Mobile">
      {tabs.map((t) => (
        <NavLink key={t.label} to={t.to} end={t.end}>
          <span className="tabbar__icon"><Icon name={t.icon} size={22} />{t.label === "Cart" && count > 0 && <span className="badge">{count}</span>}</span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function Layout() {
  const { toast } = useStore();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="main"><Outlet /></main>
      <Footer />
      <TabBar />
      <Toast message={toast} />
    </div>
  );
}

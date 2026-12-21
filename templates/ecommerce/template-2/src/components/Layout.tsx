import { useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button, Input } from "@tantuui/react";
import { categories } from "../data/catalog";
import { useStore } from "../hooks/useStore";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";
import { Toast } from "./ui";

function Header() {
  const { count, wishlist } = useStore();
  const { mode, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/category/all?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  };
  return (
    <header className="header">
      <div className="container header__bar">
        <Button className="header__burger" variant="plain" size="sm" iconOnly aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)} leadingIcon={<Icon name={open ? "close" : "menu"} size={22} />} />
        <Link to="/" className="logo" onClick={() => setOpen(false)}><span className="logo__mark">T</span>TantuStore</Link>
        <nav className={`nav${open ? " is-open" : ""}`} aria-label="Primary">
          {categories.map((c) => <NavLink key={c.slug} to={`/category/${c.slug}`} onClick={() => setOpen(false)}>{c.name}</NavLink>)}
          <NavLink to="/category/all?sale=1" onClick={() => setOpen(false)} className="nav__sale">Sale</NavLink>
        </nav>
        <form className="header__search" role="search" onSubmit={search}>
          <Input size="sm" aria-label="Search products" placeholder="Search for products" value={query} onChange={(e) => setQuery(e.target.value)} leadingIcon={<Icon name="search" size={16} />} />
        </form>
        <div className="header__actions">
          <Button variant="plain" size="sm" iconOnly aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`} onClick={toggle} leadingIcon={<Icon name={mode === "dark" ? "sun" : "moon"} size={20} />} />
          <Link to="/account/wishlist" className="icon-link" aria-label={`Wishlist, ${wishlist.length} items`}><Icon name="heart" size={20} />{wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}</Link>
          <Link to="/cart" className="icon-link" aria-label={`Cart, ${count} items`}><Icon name="cart" size={20} />{count > 0 && <span className="badge">{count}</span>}</Link>
          <Link to="/account/orders" className="icon-link header__user" aria-label="My account"><Icon name="user" size={20} /></Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Link to="/" className="logo"><span className="logo__mark">T</span>TantuStore</Link>
          <p>Modern styles for every day. Fashion, accessories and lifestyle in one place.</p>
        </div>
        <div><h4>Shop</h4><ul>{categories.map((c) => <li key={c.slug}><Link to={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul></div>
        <div><h4>Help</h4><ul><li><Link to="/account/orders">Track order</Link></li><li><Link to="/cart">Cart</Link></li><li><Link to="/account/addresses">Addresses</Link></li></ul></div>
        <div><h4>Promise</h4><ul className="footer__promise"><li><Icon name="truck" size={16} />Free delivery over ₹1,999</li><li><Icon name="refresh" size={16} />Easy returns in 7 days</li><li><Icon name="shield" size={16} />Secure payments</li></ul></div>
      </div>
      <div className="container footer__legal">© 2025 TantuStore. All rights reserved.</div>
    </footer>
  );
}

function TabBar() {
  const { count } = useStore();
  const tabs = [
    { to: "/", icon: "home", label: "Home", end: true },
    { to: "/category/women", icon: "grid", label: "Category", end: false },
    { to: "/account/wishlist", icon: "heart", label: "Wishlist", end: false },
    { to: "/cart", icon: "cart", label: "Cart", end: false },
    { to: "/account/orders", icon: "user", label: "Account", end: false },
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

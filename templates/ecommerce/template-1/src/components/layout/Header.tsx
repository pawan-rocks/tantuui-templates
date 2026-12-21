import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@tantuui/react";
import { primaryNav } from "../../data/navigation";
import { useCart } from "../../hooks/useCart";
import { AppearanceMenu, AppearanceModal } from "../common/AppearanceMenu";
import { Icon } from "../common/Icon";
import { Drawer } from "../common/Overlays";
import { SearchBar } from "../common/SearchBar";
import { MegaMenu } from "./MegaMenu";
import { SideNav } from "./SideNav";

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="TantuStore home">
      <span className="logo__mark" aria-hidden="true"><Icon name="package" size={20} /></span>
      <span className="logo__text">TantuStore</span>
    </Link>
  );
}

export function Header() {
  const { count, wishlist } = useCart();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const current = `${loc.pathname}${loc.search}`;

  return (
    <header className="header">
      <div className="container header__bar">
        <Button className="header__burger" variant="plain" size="sm" iconOnly aria-label="Open menu" onClick={() => setMenu(true)} leadingIcon={<Icon name="menu" size={22} />} />
        <Logo />
        <nav className="header__nav" aria-label="Primary">
          <MegaMenu />
          {primaryNav.map((n) => (
            // Compare path and query so "New Arrivals" and "Best Sellers" are not both active.
            <Link key={n.to} to={n.to} className={`header__link${current === n.to ? " active" : ""}`} aria-current={current === n.to ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <div className="header__search"><SearchBar /></div>
        <div className="header__actions">
          <Button className="header__search-btn" variant="plain" size="sm" iconOnly aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((o) => !o)} leadingIcon={<Icon name="search" size={20} />} />
          <AppearanceMenu />
          <Link to="/wishlist" className="icon-link hide-sm" aria-label={`Wishlist, ${wishlist.length} items`}>
            <Icon name="heart" size={20} />{wishlist.length > 0 && <span className="icon-link__badge">{wishlist.length}</span>}
          </Link>
          <Link to="/cart" className="icon-link" aria-label={`Cart, ${count} items`}>
            <Icon name="cart" size={20} />{count > 0 && <span className="icon-link__badge">{count}</span>}
          </Link>
          <Link to="/account/profile" className="icon-link hide-xs" aria-label="My account"><Icon name="user" size={20} /></Link>
        </div>
      </div>
      {searchOpen && <div className="header__search-row container"><SearchBar autoFocus /></div>}

      <Drawer side="left" isOpen={menu} onClose={() => setMenu(false)} title="Menu">
        <SideNav onNavigate={() => setMenu(false)} />
        <div className="drawer-appearance">
          <Link to="/login" className="drawer-link" onClick={() => setMenu(false)}><Icon name="user" size={18} /> Login / Register</Link>
          <Button variant="outline" onClick={() => { setMenu(false); setAppearanceOpen(true); }} leadingIcon={<Icon name="palette" size={18} />}>Appearance &amp; layout</Button>
        </div>
      </Drawer>
      <AppearanceModal isOpen={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
    </header>
  );
}

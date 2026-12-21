import { Link, Outlet, useLocation } from "react-router-dom";
import { AnnouncementBar } from "../home/AnnouncementBar";
import { Footer, UspBar } from "./Footer";
import { Header, Logo } from "./Header";
import { AccountSidebar } from "./AccountSidebar";
import { CHECKOUT_STEPS, CheckoutStepper } from "../checkout/CheckoutStepper";
import { AppearanceMenu } from "../common/AppearanceMenu";
import { useTheme } from "../../hooks/useTheme";
import { SideNav } from "./SideNav";
import { Icon } from "../common/Icon";

function SkipLink() {
  return <a className="skip-link" href="#main">Skip to content</a>;
}

export function StoreLayout() {
  const { pathname } = useLocation();
  const { sideNav } = useTheme();
  // The cart is a focused page, so it keeps its own centered width without the side navigation.
  const showSide = sideNav && pathname !== "/cart";
  return (
    <div className="shell">
      <SkipLink />
      <AnnouncementBar />
      <Header />
      <div className={`container store-body${showSide ? " has-sidenav" : ""}`}>
        {showSide && <aside className="store-body__side" aria-label="Browse"><SideNav /></aside>}
        <main id="main" className="main"><Outlet /></main>
      </div>
      {pathname !== "/" && <div className="container"><UspBar /></div>}
      <Footer />
    </div>
  );
}

export function AccountLayout() {
  return (
    <div className="shell">
      <SkipLink />
      <Header />
      <main id="main" className="container main account">
        <AccountSidebar />
        <div className="account__content"><Outlet /></div>
      </main>
      <Footer />
    </div>
  );
}

/** Slim header + stepper, no distractions while paying. The active step comes from the URL. */
export function CheckoutLayout() {
  const { pathname } = useLocation();
  const found = CHECKOUT_STEPS.findIndex((s) => pathname.startsWith(s.to));
  const step = pathname.startsWith("/checkout/confirmation") ? CHECKOUT_STEPS.length : Math.max(found, 0);
  return (
    <div className="shell">
      <SkipLink />
      <header className="header header--slim">
        <div className="container header__bar">
          <Logo />
          <span className="secure"><Icon name="lock" size={16} /> <span className="hide-xs">Secure checkout</span></span>
          <span className="header__actions"><AppearanceMenu showLayout={false} /></span>
        </div>
      </header>
      <main id="main" className="container main main--narrow">
        <CheckoutStepper active={step} />
        <Outlet />
      </main>
    </div>
  );
}

export function AuthLayout() {
  return (
    <div className="auth-shell">
      <SkipLink />
      <aside className="auth-shell__art">
        <Logo />
        <span className="auth-shell__emoji" aria-hidden="true">🛍️</span>
        <h2>Discover the latest trends</h2>
        <p>Sign in to track orders, save your wishlist and check out faster.</p>
        <ul className="auth-shell__perks">
          <li><Icon name="truck" size={18} /> Free delivery on orders above ₹999</li>
          <li><Icon name="tag" size={18} /> Member-only coupons and early deals</li>
          <li><Icon name="refresh" size={18} /> Easy 7 day returns and quick refunds</li>
          <li><Icon name="shield" size={18} /> Secure payments and saved addresses</li>
        </ul>
        <Link to="/" className="auth-shell__back">← Continue shopping</Link>
      </aside>
      <main id="main" className="auth-shell__panel">
        <div className="auth-shell__theme"><AppearanceMenu showLayout={false} /></div>
        <Outlet />
      </main>
    </div>
  );
}

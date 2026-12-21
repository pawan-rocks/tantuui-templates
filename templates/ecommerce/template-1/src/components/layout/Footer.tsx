import { Link } from "react-router-dom";
import { Button, Input, Text } from "@tantuui/react";
import { footerColumns, usp } from "../../data/navigation";
import { Icon } from "../common/Icon";
import { useToast } from "../common/Toast";
import { Logo } from "./Header";

export function UspBar() {
  return (
    <ul className="usp">
      {usp.map((u) => (
        <li key={u.title} className="usp__item">
          <span className="usp__icon"><Icon name={u.icon} size={22} /></span>
          <div><strong>{u.title}</strong><small>{u.text}</small></div>
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  const toast = useToast();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo />
          <Text as="p" size="sm" color="secondary">A modern, themeable e-commerce template with every page a store needs.</Text>
          <form className="footer__news" onSubmit={(e) => { e.preventDefault(); toast.show("Thanks for subscribing"); e.currentTarget.reset(); }}>
            <Input type="email" required aria-label="Email address" placeholder="Your email" leadingIcon={<Icon name="mail" size={16} />} />
            <Button type="submit" intent="primary">Subscribe</Button>
          </form>
        </div>
        {footerColumns.map((c) => (
          <nav key={c.title} aria-label={c.title} className="footer__col">
            <h2>{c.title}</h2>
            <ul>{c.links.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="container footer__bottom">
        <span>© 2025 TantuStore. Template with mock data.</span>
        <span className="footer__pages"><Link to="/500">500</Link><Link to="/empty-state">Empty</Link><Link to="/loading-state">Loading</Link><Link to="/not-a-page">404</Link></span>
      </div>
    </footer>
  );
}

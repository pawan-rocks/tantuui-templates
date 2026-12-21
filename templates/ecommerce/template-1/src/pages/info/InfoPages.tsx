import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button, FormField, Input, Text, Textarea } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";
import { PageHeader } from "../../components/common/PageHeader";
import { useToast } from "../../components/common/Toast";
import { faqs, policySections } from "../../data/content";

export function AboutPage() {
  const stats = [["2M+", "Happy customers"], ["50K+", "Products"], ["120+", "Cities served"], ["4.8★", "Average rating"]];
  return (
    <>
      <PageHeader title="About TantuStore" description="Everyday shopping, made simple." crumbs={[{ label: "Home", to: "/" }, { label: "About us" }]} />
      <section className="card prose">
        <Text as="p" size="lg">We started TantuStore to make online shopping feel calm: honest prices, clear product details and delivery you can count on.</Text>
        <Text as="p" color="secondary">Our catalogue spans fashion, electronics, home, beauty, sports, books and more. Every seller is vetted and every order is covered by easy returns.</Text>
      </section>
      <ul className="stats">{stats.map(([n, l]) => <li key={l}><strong>{n}</strong><span>{l}</span></li>)}</ul>
    </>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); toast.show("Message sent. We reply within one business day."); };
  return (
    <>
      <PageHeader title="Contact Us" description="We usually reply within one business day." crumbs={[{ label: "Home", to: "/" }, { label: "Contact us" }]} />
      <div className="two-col two-col--even">
        <form className="card stack" onSubmit={submit}>
          <FormField label="Name" required htmlFor="c-name"><Input id="c-name" required autoComplete="name" /></FormField>
          <FormField label="Email" required htmlFor="c-email"><Input id="c-email" type="email" required autoComplete="email" /></FormField>
          <FormField label="Message" required htmlFor="c-msg"><Textarea id="c-msg" rows={5} required /></FormField>
          <Button type="submit" intent="primary" disabled={sent}>{sent ? "Sent" : "Send message"}</Button>
        </form>
        <ul className="card contact-list">
          <li><Icon name="phone" size={20} /><div><strong>Call us</strong><span>1800 123 4567 (24x7)</span></div></li>
          <li><Icon name="mail" size={20} /><div><strong>Email</strong><span>support@tantustore.example</span></div></li>
          <li><Icon name="pin" size={20} /><div><strong>Head office</strong><span>Tech Park, Sector 62, Noida</span></div></li>
        </ul>
      </div>
    </>
  );
}

export function FaqPage() {
  return (
    <>
      <PageHeader title="Help & FAQ" crumbs={[{ label: "Home", to: "/" }, { label: "FAQ" }]} />
      <div className="faq">
        {faqs.map((f) => (
          <details key={f.q} className="faq__item">
            <summary>{f.q}<Icon name="chevronDown" size={18} /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <p className="auth-foot">Still need help? <Link to="/contact">Contact us</Link></p>
    </>
  );
}

export function PolicyPage({ kind }: { kind: "privacy" | "terms" }) {
  const title = kind === "privacy" ? "Privacy Policy" : "Terms & Conditions";
  return (
    <>
      <PageHeader title={title} description="Last updated 1 December 2025" crumbs={[{ label: "Home", to: "/" }, { label: title }]} />
      <div className="card prose">
        {policySections[kind].map((s) => (
          <section key={s.title}><Text as="h2" size="lg" weight="semibold">{s.title}</Text><Text as="p" color="secondary">{s.body}</Text></section>
        ))}
      </div>
    </>
  );
}

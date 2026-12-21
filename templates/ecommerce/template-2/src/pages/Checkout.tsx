import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Button, FormField, Input, Radio } from "@tantuui/react";
import { Icon } from "../components/Icon";
import { Breadcrumb } from "../components/ui";
import { addresses, inr } from "../data/catalog";
import { useStore } from "../hooks/useStore";
import { OrderSummary } from "./Cart";

const STEPS = ["Address", "Delivery", "Payment", "Review"] as const;
const DELIVERY = [
  { id: "standard", title: "Standard Delivery", text: "3–5 days", price: 0 },
  { id: "express", title: "Express Delivery", text: "1–2 days", price: 99 },
];
const PAYMENT = [
  { id: "card", title: "Credit / Debit Card", text: "Visa, Mastercard, RuPay" },
  { id: "upi", title: "UPI", text: "Pay with any UPI app" },
  { id: "cod", title: "Cash on Delivery", text: "Pay when your order arrives" },
];

export function CheckoutPage() {
  const { lines, total: baseTotal, placeOrder } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [addressId, setAddressId] = useState("home");
  const [delivery, setDelivery] = useState("standard");
  const [payment, setPayment] = useState("card");
  const address = addresses.find((a) => a.id === addressId) ?? addresses[0];
  const express = delivery === "express" ? 99 : 0;

  // placeOrder empties the cart, so skip the empty-cart redirect once an order has been placed.
  const placed = useRef(false);
  if (lines.length === 0 && !placed.current) return <Navigate to="/cart" replace />;

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));
  const place = () => { placed.current = true; placeOrder(address.line, express); navigate("/order-success"); };

  return (
    <div className="container stack-lg">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Cart", to: "/cart" }, { label: "Checkout" }]} />
      <ol className="steps" aria-label="Checkout progress">
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? "is-done" : i === step ? "is-current" : ""} aria-current={i === step ? "step" : undefined}>
            <span className="steps__dot">{i < step ? <Icon name="check" size={14} /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>
      <div className="two-col">
        <section className="card stack" aria-labelledby="step-title">
          <h1 id="step-title">{step === 0 ? "Delivery Address" : step === 1 ? "Delivery Options" : step === 2 ? "Payment Method" : "Review & Place Order"}</h1>

          {step === 0 && (
            <fieldset className="stack">
              <legend className="sr-only">Choose an address</legend>
              {addresses.map((a) => (
                <Radio key={a.id} name="address" value={a.id} type="box" title={`${a.label} · ${a.name}`} subtitle={`${a.line} · ${a.phone}`} checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
              ))}
              <details className="add-address">
                <summary><Icon name="plus" size={16} />Add new address</summary>
                <div className="form-grid">
                  <FormField label="Full name" htmlFor="n-name"><Input id="n-name" autoComplete="name" /></FormField>
                  <FormField label="Phone" htmlFor="n-phone"><Input id="n-phone" type="tel" autoComplete="tel" /></FormField>
                  <FormField label="Address" htmlFor="n-line"><Input id="n-line" autoComplete="street-address" /></FormField>
                  <FormField label="Pincode" htmlFor="n-pin"><Input id="n-pin" inputMode="numeric" autoComplete="postal-code" /></FormField>
                </div>
              </details>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset className="stack">
              <legend className="sr-only">Choose delivery speed</legend>
              {DELIVERY.map((d) => (
                <Radio key={d.id} name="delivery" value={d.id} type="box" title={d.title} subtitle={`${d.text} · ${d.price === 0 ? "Free" : inr(d.price)}`} checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
              ))}
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="stack">
              <legend className="sr-only">Choose payment method</legend>
              {PAYMENT.map((m) => (
                <Radio key={m.id} name="payment" value={m.id} type="box" title={m.title} subtitle={m.text} checked={payment === m.id} onChange={() => setPayment(m.id)} />
              ))}
              {payment === "card" && (
                <div className="form-grid">
                  <FormField label="Card number" htmlFor="c-num"><Input id="c-num" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" /></FormField>
                  <FormField label="Name on card" htmlFor="c-name"><Input id="c-name" autoComplete="cc-name" /></FormField>
                  <FormField label="Expiry" htmlFor="c-exp"><Input id="c-exp" autoComplete="cc-exp" placeholder="MM / YY" /></FormField>
                  <FormField label="CVV" htmlFor="c-cvv"><Input id="c-cvv" type="password" autoComplete="cc-csc" placeholder="•••" /></FormField>
                </div>
              )}
              {payment === "upi" && <FormField label="UPI ID" htmlFor="c-upi"><Input id="c-upi" placeholder="name@bank" /></FormField>}
            </fieldset>
          )}

          {step === 3 && (
            <div className="stack">
              <div className="review-box"><Icon name="pin" size={18} /><div><strong>Deliver to {address.label}</strong><p className="muted">{address.name}, {address.line}</p></div><Button variant="plain" size="xs" onClick={() => setStep(0)}>Change</Button></div>
              <div className="review-box"><Icon name="truck" size={18} /><div><strong>{DELIVERY.find((d) => d.id === delivery)?.title}</strong><p className="muted">Arrives in {DELIVERY.find((d) => d.id === delivery)?.text}</p></div><Button variant="plain" size="xs" onClick={() => setStep(1)}>Change</Button></div>
              <div className="review-box"><Icon name="card" size={18} /><div><strong>{PAYMENT.find((m) => m.id === payment)?.title}</strong><p className="muted">You will not be charged in this demo.</p></div><Button variant="plain" size="xs" onClick={() => setStep(2)}>Change</Button></div>
              <p className="muted">By placing your order you agree to our <Link to="/">terms of sale</Link>.</p>
            </div>
          )}

          <div className="step-actions">
            <Button variant="outline" onClick={step === 0 ? () => navigate("/cart") : back}>{step === 0 ? "Back to cart" : "Back"}</Button>
            {step < STEPS.length - 1
              ? <Button intent="primary" size="lg" onClick={next}>Continue</Button>
              : <Button intent="primary" size="lg" onClick={place} leadingIcon={<Icon name="lock" size={16} />}>Place Order · {inr(baseTotal + express)}</Button>}
          </div>
        </section>
        <OrderSummary extra={express} />
      </div>
    </div>
  );
}

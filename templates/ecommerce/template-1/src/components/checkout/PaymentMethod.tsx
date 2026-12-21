import { Input } from "@tantuui/react";
import type { PaymentMethodInfo } from "../../types";
import { Icon } from "../common/Icon";

const ICON = { card: "card", upi: "wallet", netbanking: "home", cod: "box" } as const;

export function PaymentMethod({ method: m, selected, onSelect }: { method: PaymentMethodInfo; selected: boolean; onSelect: () => void }) {
  return (
    <div className={`payment-method${selected ? " is-selected" : ""}`}>
      <label className="payment-method__head">
        <input type="radio" name="payment" className="sr-only" checked={selected} onChange={onSelect} />
        <span className="payment-method__icon"><Icon name={ICON[m.kind]} size={20} /></span>
        <span>
          <strong>{m.title}</strong>
          <small>{m.subtitle}</small>
        </span>
        <span className="payment-method__radio" aria-hidden="true" />
      </label>
      {selected && m.kind === "card" && (
        <div className="payment-method__form">
          <Input aria-label="Card number" placeholder="Card number" inputMode="numeric" autoComplete="cc-number" />
          <div className="payment-method__pair">
            <Input aria-label="Expiry" placeholder="MM / YY" autoComplete="cc-exp" />
            <Input aria-label="CVV" placeholder="CVV" type="password" autoComplete="cc-csc" />
          </div>
          <Input aria-label="Name on card" placeholder="Name on card" autoComplete="cc-name" />
        </div>
      )}
      {selected && m.kind === "upi" && (
        <div className="payment-method__form"><Input aria-label="UPI ID" placeholder="name@bank" /></div>
      )}
    </div>
  );
}

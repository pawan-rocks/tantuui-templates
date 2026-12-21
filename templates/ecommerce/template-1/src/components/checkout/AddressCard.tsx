import type { ReactNode } from "react";
import { Pill } from "@tantuui/react";
import type { Address } from "../../types";
import { Icon } from "../common/Icon";

/** Selectable (radio) when `selected`/`onSelect` are passed, otherwise a plain card with `actions`. */
export function AddressCard({ address: a, selected, onSelect, actions }: { address: Address; selected?: boolean; onSelect?: () => void; actions?: ReactNode }) {
  const selectable = onSelect !== undefined;
  const body = (
    <>
      <div className="address-card__head">
        <Icon name={a.label === "Office" ? "box" : "home"} size={18} />
        <strong>{a.label}</strong>
        {a.isDefault && <Pill label="Default" intent="primary" variant="subtle" size="xs" />}
      </div>
      <p>{a.name} · {a.phone}</p>
      <p className="address-card__line">{a.line1}, {a.city}, {a.state} {a.pincode}</p>
      {actions && <div className="address-card__actions">{actions}</div>}
    </>
  );
  if (!selectable) return <div className="address-card">{body}</div>;
  return (
    <label className={`address-card is-selectable${selected ? " is-selected" : ""}`}>
      <input type="radio" name="address" className="sr-only" checked={!!selected} onChange={onSelect} />
      {body}
    </label>
  );
}

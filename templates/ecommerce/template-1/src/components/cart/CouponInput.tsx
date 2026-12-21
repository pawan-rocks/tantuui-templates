import { useState, type FormEvent } from "react";
import { Button, Input } from "@tantuui/react";
import { coupons } from "../../data/content";
import { useCart } from "../../hooks/useCart";
import { Icon } from "../common/Icon";

export function CouponInput() {
  const { coupon, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = applyCoupon(code);
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) setCode("");
  };

  if (coupon) {
    return (
      <div className="coupon coupon--applied">
        <Icon name="tag" size={18} />
        <span><strong>{coupon}</strong> applied ({coupons[coupon]?.label})</span>
        <Button variant="plain" size="xs" intent="danger" onClick={() => { removeCoupon(); setMsg(null); }}>Remove</Button>
      </div>
    );
  }
  return (
    <form className="coupon" onSubmit={submit}>
      <div className="coupon__row">
        <Input size="md" value={code} placeholder="Coupon code" aria-label="Coupon code" isInvalid={msg ? !msg.ok : false} leadingIcon={<Icon name="tag" size={16} />} onChange={(e) => setCode(e.target.value)} />
        <Button type="submit" variant="outline" intent="primary">Apply</Button>
      </div>
      {msg && <p className={`coupon__msg ${msg.ok ? "is-ok" : "is-error"}`} role="status">{msg.text}</p>}
      <p className="coupon__hint">Try WELCOME10, STYLE20 or UPI5</p>
    </form>
  );
}

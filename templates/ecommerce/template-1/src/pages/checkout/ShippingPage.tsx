import { useNavigate } from "react-router-dom";
import { Button, Radio, RadioGroup, Text } from "@tantuui/react";
import { shippingOptions } from "../../data/account";
import { formatPrice } from "../../hooks/format";
import { useCart } from "../../hooks/useCart";
import { CheckoutFrame, CheckoutSummary } from "./shared";

export function ShippingPage() {
  const { checkout, setCheckout } = useCart();
  const navigate = useNavigate();
  return (
    <CheckoutFrame summary={<CheckoutSummary />}>
      <Text as="h1" size="2xl" weight="bold">Delivery Method</Text>
      <RadioGroup name="shipping" value={checkout.shippingId} onChange={(v) => setCheckout({ shippingId: v })}>
        {shippingOptions.map((s) => (
          <Radio key={s.id} value={s.id} intent="primary" title={`${s.title} · ${s.price === 0 ? "Free" : formatPrice(s.price)}`} subtitle={`Arrives in ${s.eta}`} />
        ))}
      </RadioGroup>
      <div className="step-actions">
        <Button variant="plain" onClick={() => navigate("/checkout/address")}>Back</Button>
        <Button size="lg" intent="primary" onClick={() => navigate("/checkout/payment")}>Continue to payment</Button>
      </div>
    </CheckoutFrame>
  );
}

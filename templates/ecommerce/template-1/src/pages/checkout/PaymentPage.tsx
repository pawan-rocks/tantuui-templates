import { useNavigate } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { PaymentMethod } from "../../components/checkout/PaymentMethod";
import { Icon } from "../../components/common/Icon";
import { paymentMethods } from "../../data/account";
import { useCart } from "../../hooks/useCart";
import { CheckoutFrame, CheckoutSummary } from "./shared";

export function PaymentPage() {
  const { checkout, setCheckout } = useCart();
  const navigate = useNavigate();
  return (
    <CheckoutFrame summary={<CheckoutSummary />}>
      <Text as="h1" size="2xl" weight="bold">Payment</Text>
      <div className="stack" role="radiogroup" aria-label="Payment methods">
        {paymentMethods.map((m) => <PaymentMethod key={m.id} method={m} selected={checkout.paymentId === m.id} onSelect={() => setCheckout({ paymentId: m.id })} />)}
      </div>
      <p className="secure-note"><Icon name="lock" size={14} /> Payments are encrypted. This template uses mock data and charges nothing.</p>
      <div className="step-actions">
        <Button variant="plain" onClick={() => navigate("/checkout/shipping")}>Back</Button>
        <Button size="lg" intent="primary" onClick={() => navigate("/checkout/review")}>Review order</Button>
      </div>
    </CheckoutFrame>
  );
}

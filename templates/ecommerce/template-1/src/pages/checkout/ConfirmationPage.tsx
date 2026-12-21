import { Link, useLocation } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";
import { formatPrice } from "../../hooks/format";

export function ConfirmationPage() {
  const state = useLocation().state as { orderId?: string; total?: number } | null;
  const orderId = state?.orderId ?? "TS102034";
  return (
    <div className="center-card card">
      <span className="success-badge"><Icon name="check" size={36} /></span>
      <Text as="h1" size="3xl" weight="bold">Order Placed!</Text>
      <Text as="p" color="secondary">Thank you for your purchase. A confirmation email is on its way.</Text>
      <dl className="kv">
        <div><dt>Order ID</dt><dd>#{orderId}</dd></div>
        {state?.total !== undefined && <div><dt>Amount paid</dt><dd>{formatPrice(state.total)}</dd></div>}
        <div><dt>Estimated delivery</dt><dd>4 to 6 days</dd></div>
      </dl>
      <div className="step-actions step-actions--center">
        <Link to="/account/tracking"><Button size="lg" intent="primary" leadingIcon={<Icon name="truck" size={18} />}>Track Order</Button></Link>
        <Link to="/account/orders/TS102034"><Button size="lg" variant="outline" leadingIcon={<Icon name="download" size={18} />}>View Invoice</Button></Link>
        <Link to="/"><Button size="lg" variant="plain">Continue shopping</Button></Link>
      </div>
    </div>
  );
}

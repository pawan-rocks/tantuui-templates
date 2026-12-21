import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Input, Text } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";
import { OrderStatus } from "../../components/common/OrderStatus";
import { OrderTimeline } from "../../components/common/OrderTimeline";
import { PageHeader } from "../../components/common/PageHeader";
import { orders } from "../../data/account";

export function TrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [value, setValue] = useState(id ?? "");
  const [error, setError] = useState("");
  const order = orders.find((o) => o.id === (id ?? orders[0].id));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = value.trim().replace(/^#/, "").toUpperCase();
    if (!orders.some((o) => o.id === clean)) { setError("We could not find that order ID."); return; }
    setError("");
    navigate(`/account/tracking/${clean}`);
  };

  return (
    <>
      <PageHeader title="Track Your Order" description="Enter an order ID, for example TS102034." crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Tracking" }]} />
      <form className="card track-form" onSubmit={submit}>
        <Input aria-label="Order ID" placeholder="Enter Order ID (e.g. TS102034)" value={value} isInvalid={!!error} onChange={(e) => setValue(e.target.value)} leadingIcon={<Icon name="search" size={16} />} />
        <Button type="submit" intent="primary">Track</Button>
      </form>
      {error && <p className="field-error" role="alert">{error}</p>}
      {order && (
        <section className="card" aria-label={`Tracking for ${order.id}`}>
          <div className="card__head">
            <Text as="h2" weight="bold" size="lg">Order #{order.id}</Text>
            <OrderStatus state={order.state} />
          </div>
          {order.eta && <p className="eta"><Icon name="clock" size={16} /> Expected by {order.eta}</p>}
          <OrderTimeline steps={order.steps} current={order.currentStep} />
        </section>
      )}
    </>
  );
}

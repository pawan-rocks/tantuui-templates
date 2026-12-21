import { Pill } from "@tantuui/react";
import type { Intent } from "@tantuui/react";
import type { OrderState } from "../../types";

const MAP: Record<OrderState, { label: string; intent: Intent }> = {
  placed: { label: "Placed", intent: "info" },
  packed: { label: "Packed", intent: "info" },
  shipped: { label: "In Transit", intent: "primary" },
  "out-for-delivery": { label: "Out for Delivery", intent: "warning" },
  delivered: { label: "Delivered", intent: "success" },
  cancelled: { label: "Cancelled", intent: "danger" },
  returned: { label: "Returned", intent: "default" },
};

export function OrderStatus({ state }: { state: OrderState }) {
  const s = MAP[state];
  return <Pill label={s.label} intent={s.intent} variant="subtle" size="sm" />;
}

export function StatusPill({ label, intent }: { label: string; intent: Intent }) {
  return <Pill label={label} intent={intent} variant="subtle" size="sm" />;
}

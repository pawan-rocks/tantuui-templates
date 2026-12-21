import { Stepper } from "@tantuui/react";

export const CHECKOUT_STEPS = [
  { label: "Cart", to: "/cart" },
  { label: "Address", to: "/checkout/address" },
  { label: "Shipping", to: "/checkout/shipping" },
  { label: "Payment", to: "/checkout/payment" },
  { label: "Review", to: "/checkout/review" },
];

/** `active` is an index into CHECKOUT_STEPS. */
export function CheckoutStepper({ active }: { active: number }) {
  return (
    <div className="checkout-stepper">
      <Stepper
        size="sm"
        intent="primary"
        activeStep={active}
        aria-label="Checkout progress"
        steps={CHECKOUT_STEPS.map((s, i) => ({ id: s.label, label: s.label, status: i < active ? "completed" : i === active ? "in-progress" : "pending" }))}
      />
    </div>
  );
}

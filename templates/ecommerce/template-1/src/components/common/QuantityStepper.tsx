import { Button } from "@tantuui/react";
import { Icon } from "./Icon";

export function QuantityStepper({ value, onChange, min = 1, max = 10, label = "Quantity" }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label?: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <Button variant="outline" size="xs" iconOnly aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} leadingIcon={<Icon name="minus" size={14} />} />
      <output className="qty__value" aria-live="polite">{value}</output>
      <Button variant="outline" size="xs" iconOnly aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} leadingIcon={<Icon name="plus" size={14} />} />
    </div>
  );
}

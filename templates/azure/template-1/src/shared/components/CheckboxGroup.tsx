"use client";
import type { ReactNode } from "react";
import { Checkbox } from "@/shared/ui";

export interface CheckboxOption<V extends string> {
  value: V;
  label: ReactNode;
}

interface CheckboxGroupProps<V extends string> {
  label: ReactNode;
  options: readonly CheckboxOption<V>[];
  values: readonly V[];
  /** Receives the new values in option order */
  onChange: (values: V[]) => void;
  /** "inline" wraps options in a row (e.g. weekdays); "stack" lists them one per line */
  layout?: "inline" | "stack";
  required?: boolean;
  disabled?: boolean;
  helperText?: ReactNode;
  errorText?: ReactNode;
  /** Content at the right of the label, e.g. a "Select all" button */
  action?: ReactNode;
}

/**
 * A labelled set of checkboxes that looks like the other form fields: TantuUI
 * FormField label and helper/error text, with the options in an input-styled box.
 */
export function CheckboxGroup<V extends string>({
  label,
  options,
  values,
  onChange,
  layout = "stack",
  required,
  disabled,
  helperText,
  errorText,
  action,
}: CheckboxGroupProps<V>) {
  const toggle = (v: V, on: boolean) => onChange(options.map((o) => o.value).filter((x) => (x === v ? on : values.includes(x))));
  return (
    // Browser fieldsets add a groove border, padding and margin; reset them
    <fieldset className="tui-form-field" style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }} aria-invalid={errorText ? true : undefined}>
      {/* float makes the legend a normal block so it can lay out the label and action */}
      <legend className="tui-flex tui-items-center tui-justify-between tui-gap-2 tui-w-full" style={{ float: "left", padding: 0 }}>
        <span className="tui-label tui-label--md tui-label--default">
          {label}
          {required && <span className="tui-label__required" aria-hidden="true">*</span>}
        </span>
        {action}
      </legend>
      <div
        className={`tui-bg-white tui-rounded-md tui-border-1 tui-p-3 ${layout === "inline" ? "tui-flex tui-flex-wrap tui-gap-x-6 tui-gap-y-3" : "tui-flex tui-flex-col tui-gap-3"}`}
        style={{
          clear: "both",
          // Same outline as TantuUI outline inputs; danger when invalid
          borderColor: errorText ? "var(--tui-color-danger-500)" : "var(--tui-color-brand-default-300)",
        }}
      >
        {options.map((o) => (
          <Checkbox key={o.value} label={o.label} checked={values.includes(o.value)} disabled={disabled} onChange={(e) => toggle(o.value, e.target.checked)} />
        ))}
      </div>
      {errorText ? <div className="tui-form-field__error">{errorText}</div> : helperText ? <div className="tui-form-field__helper">{helperText}</div> : null}
    </fieldset>
  );
}

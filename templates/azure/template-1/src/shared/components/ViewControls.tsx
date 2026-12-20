"use client";
import type { ComponentProps, ReactNode } from "react";
import { Button, Text } from "@/shared/ui";
import { Icon } from "./Icon";

/**
 * TantuUI outline Buttons use brand-default-600 for border and text; outline Inputs and
 * Dropdowns use brand-default-300 with black text. Inline because the component's
 * two-class selector outranks utility classes.
 */
export const fieldOutline = { borderColor: "var(--tui-color-brand-default-300)", color: "var(--tui-color-brand-black-900)" } as const;

/** Outline button that matches the Dropdowns and Inputs next to it. */
export function FieldButton({ style, ...props }: ComponentProps<typeof Button>) {
  return <Button variant="outline" size="sm" {...props} style={{ ...fieldOutline, ...style }} />;
}

export type Layout = "list" | "grid";

/** List / grid toggle, 32px tall to line up with sm Dropdowns. */
export function LayoutToggle({ value, onChange, className = "" }: { value: Layout; onChange: (l: Layout) => void; className?: string }) {
  return (
    <div
      role="group"
      aria-label="Layout"
      className={`tui-inline-flex tui-items-center tui-gap-0_5 tui-rounded-md tui-border-1 tui-px-0_5 tui-shrink-0 ${className}`}
      style={{ borderColor: fieldOutline.borderColor, height: "var(--tui-size-sm)", boxSizing: "border-box" }}
    >
      {(["list", "grid"] as const).map((l) => (
        <Button
          key={l}
          size="xs"
          variant={value === l ? "soft" : "plain"}
          intent={value === l ? "indigo" : "coal"}
          aria-label={l === "list" ? "List view" : "Grid view"}
          aria-pressed={value === l}
          onClick={() => onChange(l)}
        >
          <Icon name={l === "list" ? "view_list" : "grid_view"} size="sm" />
        </Button>
      ))}
    </div>
  );
}

/** Centered icon, title and hint for empty lists. */
export function EmptyState({ icon, title, hint }: { icon: string; title: string; hint?: ReactNode }) {
  return (
    <div className="tui-flex tui-flex-col tui-items-center tui-gap-2 tui-py-12 tui-text-center">
      <Icon name={icon} size="2xl" className="tui-text-coal-400" />
      <Text size="sm" weight="semibold">{title}</Text>
      {hint && <Text size="xs" color="secondary">{hint}</Text>}
    </div>
  );
}

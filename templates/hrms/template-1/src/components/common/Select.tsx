import { Children, isValidElement, useMemo, type ChangeEvent, type ReactNode } from "react";
import { Dropdown, type DropdownOption, type DropdownProps } from "@tantuui/react";

/** Dropdown cannot hold an empty-string value, so "" (e.g. "All departments") is stored under a sentinel. */
const EMPTY = "__empty__";
const text = (node: ReactNode): string =>
  Children.toArray(node).map((n) => (typeof n === "string" || typeof n === "number" ? String(n) : isValidElement(n) ? text((n.props as { children?: ReactNode }).children) : "")).join("");

type Props = Omit<DropdownProps, "value" | "defaultValue" | "onChange" | "options" | "values" | "multiple" | "children"> & {
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  /** <option> elements, same authoring style as a native select. */
  children: ReactNode;
  /** Fixed, content-sized width (for toolbars and page headers) instead of filling the parent. */
  inline?: boolean;
};

/**
 * Drop-in replacement for a native select, built on the TantuUI Dropdown (whose rows are ListItems).
 * Keeps the `<option>` children and `onChange(e)` shape so pages stay simple.
 */
export function Select({ value, onChange, children, variant = "outline", size = "md", inline, className, ...rest }: Props) {
  const options = useMemo<DropdownOption[]>(
    () => Children.toArray(children).filter(isValidElement).map((el) => {
      const p = el.props as { value?: string; children?: ReactNode; disabled?: boolean };
      const label = text(p.children);
      return { value: (p.value ?? label) === "" ? EMPTY : String(p.value ?? label), label, disabled: p.disabled };
    }),
    [children],
  );
  const dropdown = (
    <Dropdown
      {...rest}
      className={className}
      intent="primary"
      variant={variant}
      size={size}
      options={options}
      value={value === "" ? EMPTY : value}
      onChange={(v) => { if (v !== null) onChange({ target: { value: v === EMPTY ? "" : v } } as ChangeEvent<HTMLSelectElement>); }}
      dropdownWidth="trigger"
      maxMenuHeight="18rem"
    />
  );
  // TantuUI sets width:100% on the dropdown root, so inline sizing is applied by a wrapper.
  return inline ? <div className="tui-w-48">{dropdown}</div> : dropdown;
}

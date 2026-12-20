import type { ReactNode } from "react";
import { Input } from "@tantuui/react";
import { Select } from "./Select";
import { Icon } from "./Icon";

export function FilterToolbar({ children }: { children: ReactNode }) {
  return <div className="toolbar tui-flex tui-flex-wrap tui-items-center tui-gap-3 tui-px-5 tui-py-4" role="search">{children}</div>;
}

export function SearchField({
  value, onChange, placeholder = "Search", label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <div className="toolbar__search">
      <Input intent="primary"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        leadingIcon={<Icon name="search" size={16} />}
        clearable
        onClear={() => onChange("")}
        variant="outline"
        size="md"
      />
    </div>
  );
}

export function FilterSelect({
  value, onChange, options, allLabel, label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  allLabel: string;
  label: string;
}) {
  return (
    <div className="toolbar__filter">
      <Select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} size="md" variant="outline">
        <option value="">{allLabel}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Select>
    </div>
  );
}

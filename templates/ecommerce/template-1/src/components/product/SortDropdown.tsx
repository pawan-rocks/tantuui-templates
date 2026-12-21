import { Select } from "@tantuui/react";
import { SORT_OPTIONS, type SortKey } from "../../hooks/catalog";

export function SortDropdown({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  return (
    <label className="sort">
      <span className="sort__label">Sort by</span>
      <Select size="sm" value={value} aria-label="Sort products" onChange={(e) => onChange(e.target.value as SortKey)}>
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Select>
    </label>
  );
}

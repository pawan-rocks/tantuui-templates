"use client";
import { useRef, type KeyboardEvent } from "react";

export interface PageTab<T extends string> {
  id: T;
  label: string;
}

interface PageTabsProps<T extends string> {
  tabs: PageTab<T>[];
  value: T;
  onChange: (id: T) => void;
  "aria-label": string;
  /** Prefix for tab element ids. Tab ids are `${idPrefix}-tab-${id}`. */
  idPrefix: string;
  /** id of the tabpanel the tabs control */
  panelId?: string;
}

/** Underlined page tabs with roving focus (Arrow keys, Home, End). Sits on a bottom border. */
export function PageTabs<T extends string>({ tabs, value, onChange, idPrefix, panelId, ...rest }: PageTabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(tabs[next].id);
  };
  return (
    <div role="tablist" aria-label={rest["aria-label"]} className="tui-flex tui-items-end tui-overflow-x-auto tui-gap-1 tui-min-w-0">
      {tabs.map((t, i) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            id={`${idPrefix}-tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={panelId}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`tui-whitespace-nowrap tui-px-3 tui-py-3 tui-text-sm tui-border-b-2 tui-cursor-pointer tui-bg-transparent ${
              active ? "tui-border-indigo-600 tui-text-indigo-600 tui-font-semibold" : "tui-border-transparent tui-text-coal-700"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

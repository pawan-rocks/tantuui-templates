import { createContext, useContext, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { NavLink, Outlet } from "react-router-dom";

/** TantuUI has no Tabs component: composed from buttons/links with tokens. */
export function Tabs<T extends string>({
  items, value, onChange, label,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = items.findIndex((t) => t.value === value);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = items[(next + items.length) % items.length];
    onChange(t.value);
    requestAnimationFrame(() => e.currentTarget.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === value}
          tabIndex={t.value === value ? 0 : -1}
          className={`tabs__tab ${t.value === value ? "tabs__tab--active" : ""}`}
          onClick={() => onChange(t.value)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** Tabs that are real routes (each tab is a link). */
export function RouteTabs({ items, label }: { items: { to: string; label: string; end?: boolean }[]; label: string }) {
  return (
    <nav className="tabs" aria-label={label}>
      {items.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end ?? true}
          className={({ isActive }) => `tabs__tab ${isActive ? "tabs__tab--active" : ""}`}
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}

const TabsSlot = createContext<HTMLElement | null>(null);
/** Route tabs with a right-aligned slot. Child routes fill it with <TabsActions>. */
export function TabbedLayout({ items, label }: { items: { to: string; label: string; end?: boolean }[]; label: string }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <TabsSlot.Provider value={slot}>
      <div className="tabs-bar">
        <RouteTabs items={items} label={label} />
        <div className="tabs-bar__actions" ref={setSlot} />
      </div>
      <Outlet />
    </TabsSlot.Provider>
  );
}
/** Renders its children on the right of the tab bar (parallel to the tabs). */
export function TabsActions({ children }: { children: ReactNode }) {
  const slot = useContext(TabsSlot);
  return slot ? createPortal(children, slot) : null;
}

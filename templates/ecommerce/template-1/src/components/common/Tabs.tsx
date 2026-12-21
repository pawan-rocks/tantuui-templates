import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem { id: string; label: string; content: ReactNode }

export function Tabs({ items, initial }: { items: TabItem[]; initial?: string }) {
  const [active, setActive] = useState(initial ?? items[0]?.id);
  const uid = useId();

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    setActive(items[n].id);
    document.getElementById(`${uid}-tab-${items[n].id}`)?.focus();
  };

  return (
    <div className="tabs">
      <div className="tabs__list" role="tablist">
        {items.map((t, i) => (
          <button
            key={t.id}
            id={`${uid}-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={active === t.id}
            aria-controls={`${uid}-panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            className={`tabs__tab${active === t.id ? " is-active" : ""}`}
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {items.map((t) => (
        <div
          key={t.id}
          id={`${uid}-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${t.id}`}
          hidden={active !== t.id}
          className="tabs__panel"
        >
          {active === t.id && t.content}
        </div>
      ))}
    </div>
  );
}

import { useRef, useState } from "react";
import { Button, Popover } from "@tantuui/react";
import { Icon } from "./Icon";

export interface RowMenuItem {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

/** Overflow ("...") menu. The trigger is a real button so actions are keyboard reachable. */
export function RowMenu({ items, label = "Row actions" }: { items: RowMenuItem[]; label?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <Button ref={ref} variant="plain" intent="default" size="sm" iconOnly aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="more" size={18} />
      </Button>
      <Popover triggerRef={ref} isOpen={open} onClose={() => setOpen(false)} placement="bottom-end">
        <div className="menu-panel" role="menu">
          {items.map((i) => (
            <button
              key={i.label}
              type="button"
              role="menuitem"
              className={`menu-item ${i.danger ? "menu-item--danger" : ""}`}
              onClick={() => { setOpen(false); i.onClick(); }}
            >
              {i.label}
            </button>
          ))}
        </div>
      </Popover>
    </span>
  );
}

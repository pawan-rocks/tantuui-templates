"use client";
import { useRef, useState } from "react";
import { Button, ListGroup, ListItem, Popover } from "@/shared/ui";
import { Icon } from "./Icon";

export interface ActionMenuItem {
  id: string;
  label: string;
  icon: string;
  danger?: boolean;
  onSelect: () => void;
}

/** "..." button that opens a TantuUI ListGroup menu in a Popover. */
export function ActionMenu({ label, items }: { label: string; items: ActionMenuItem[] }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    ref.current?.focus();
  };
  return (
    <>
      <Button ref={ref} variant="outline" className="!tui-p-2" size="sm" intent="secondary" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="more_horiz" size="lg" />
      </Button>
      <Popover triggerRef={ref} isOpen={open} onClose={close} placement="bottom-end">
        <ListGroup role="menu" aria-label={label} size="sm" bordered rounded radiusSize="lg" separators={false}>
          {items.map((it) => (
            <ListItem
              key={it.id}
              // ListItem sets role="button"; props spread after it, so this makes it a menu item
              role="menuitem"
              size="sm"
              divider={false}
              hoverable
              intent={it.danger ? "danger" : "default"}
              titlePrefixIcon={<Icon name={it.icon} size="sm" className={it.danger ? "tui-text-danger-600" : undefined} />}
              title={<span className={it.danger ? "tui-text-danger-600" : undefined}>{it.label}</span>}
              onClick={() => {
                setOpen(false);
                it.onSelect();
              }}
            />
          ))}
        </ListGroup>
      </Popover>
    </>
  );
}

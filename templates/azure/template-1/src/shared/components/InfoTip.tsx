"use client";
import { useRef, useState } from "react";
import { Popover, Text } from "@/shared/ui";
import { Icon } from "./Icon";

/** "i" button that shows a short explanation in a TantuUI Popover (click or keyboard). */
export function InfoTip({ label, text }: { label: string; text: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={`About ${label}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="tui-inline-flex tui-items-center tui-justify-center tui-shrink-0 tui-w-5 tui-h-5 tui-p-0 tui-border-0 tui-leading-none tui-bg-transparent tui-cursor-pointer tui-text-coal-500 hover:tui-text-coal-700 tui-rounded-full"
      >
        <Icon name="info" size="md" />
      </button>
      <Popover triggerRef={ref} isOpen={open} onClose={() => setOpen(false)} placement="bottom-start">
        <div role="tooltip" className="tui-bg-white tui-rounded-lg tui-border-1 tui-border-coal-200 tui-shadow-md tui-p-3 tui-max-w-xs">
          <Text size="xs">{text}</Text>
        </div>
      </Popover>
    </>
  );
}

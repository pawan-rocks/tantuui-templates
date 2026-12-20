"use client";
import { useRef, useState, type ReactNode } from "react";
import { Button, Popover } from "@/shared/ui";

export const EMOJIS = ["👍", "❤️", "🎉", "😄", "🙌", "👀", "🔥", "✅", "🚀", "💯", "😂", "🤔", "👏", "🙏", "😍", "😮", "😢", "⚡", "📌", "✨"];

interface EmojiPickerProps {
  onPick: (emoji: string) => void;
  /** Accessible name of the trigger */
  label: string;
  /** Trigger content (icon) */
  children: ReactNode;
  size?: "xs" | "sm";
}

/** Button that opens a small emoji grid in a TantuUI Popover. */
export function EmojiPicker({ onPick, label, children, size = "sm" }: EmojiPickerProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={ref} variant="plain" size={size} intent="coal" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {children}
      </Button>
      <Popover triggerRef={ref} isOpen={open} onClose={() => setOpen(false)} placement="top-end">
        <div role="dialog" aria-label="Choose an emoji" className="tui-grid tui-grid-cols-5 tui-gap-1 tui-p-2 tui-bg-white tui-rounded-lg tui-border-1 tui-border-coal-200 tui-shadow-md">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              aria-label={e}
              className="tui-w-8 tui-h-8 tui-inline-flex tui-items-center tui-justify-center tui-rounded-md tui-border-0 tui-bg-transparent tui-cursor-pointer hover:tui-bg-coal-100 tui-text-lg"
              onClick={() => {
                onPick(e);
                setOpen(false);
              }}
            >
              {e}
            </button>
          ))}
        </div>
      </Popover>
    </>
  );
}

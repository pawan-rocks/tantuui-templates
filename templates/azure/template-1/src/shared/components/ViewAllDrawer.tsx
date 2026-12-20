"use client";
import { useState, type ReactNode } from "react";
import { Button } from "@/shared/ui";
import { ResponsiveDrawer } from "./ResponsiveDrawer";
import { Icon } from "./Icon";

interface ViewAllDrawerProps {
  /** Drawer heading, usually the card title */
  title: string;
  subtitle?: string;
  label?: string;
  /** Show a trailing arrow after the label */
  arrow?: boolean;
  children: ReactNode;
}

/** "View All" button for a card header that opens the full list in a ResponsiveDrawer. */
export function ViewAllDrawer({ title, subtitle, label = "View All", arrow = false, children }: ViewAllDrawerProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="plain" size="xs" intent="indigo" className="tui-font-semibold" aria-haspopup="dialog" trailingIcon={arrow ? <Icon name="arrow_forward" size="sm" /> : undefined} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ResponsiveDrawer width="600px" isOpen={open} onClose={() => setOpen(false)} title={title} subtitle={subtitle}>
        {children}
      </ResponsiveDrawer>
    </>
  );
}

"use client";
import { Button } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useSidebar } from "./SidebarContext";
import styles from "./MenuButton.module.css";

/** Opens the sidebar drawer. Shown below lg only. */
export function MenuButton() {
  const { mobileOpen, setMobileOpen } = useSidebar();
  return (
    <span className={styles.wrap}>
      <Button
        variant="plain"
        size="xl"
        iconOnly
        aria-label="Open menu"
        aria-expanded={mobileOpen}
        aria-controls="app-sidebar"
        onClick={() => setMobileOpen(true)}
        leadingIcon={<Icon name="menu" size="2xl" />}
      />
    </span>
  );
}

"use client";
import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { cn } from "@/shared/utils";
import { useSidebar } from "./SidebarContext";
import styles from "./Sidebar.module.css";

const items = [
  ["Overview", "grid_view", "/"],
  ["Projects", "folder", "/projects"],
  ["Tasks", "checklist", "/tasks"],
  ["Analytics", "bar_chart", "/analytics"],
  ["Documents", "description", "/documents"],
  ["Messages", "mail", "/messages"],
  ["Team", "group", "/team"],
  ["Settings", "settings", "/settings"],
] as const;

export function Sidebar() {
  const pathname = usePathname();
  // Under the master app the base path is /<category>/<id>; standalone it is empty and the link is hidden.
  const category = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").split("/").filter(Boolean)[0];
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useSidebar();

  // Mobile drawer: close on Escape and lock page scroll while open.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen, setMobileOpen]);

  const asideClass = cn(styles.aside, collapsed && styles.collapsed, mobileOpen && styles.open);

  return (
    <>
      {mobileOpen && <div className={styles.backdrop} onClick={() => setMobileOpen(false)} aria-hidden="true" />}
      <aside
        id="app-sidebar"
        aria-label="Primary"
        className={`tui-flex tui-flex-col tui-gap-1 tui-p-4 tui-bg-white tui-border-r-1 tui-border-coal-200 ${asideClass}`}
      >
        {/* Desktop collapse toggle: pinned to the sidebar's right edge in both states */}
        <button
          type="button"
          className={styles.edgeToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar"
          onClick={toggleCollapsed}
        >
          <Icon name={collapsed ? "chevron_right" : "chevron_left"} size="xl" />
        </button>
        <div className={`tui-flex tui-items-center tui-justify-between tui-gap-2 tui-pb-4 ${collapsed ? "lg:tui-justify-center" : ""}`}>
          <Link href="/" aria-label="Workspace home" className="tui-flex tui-items-center tui-gap-2 tui-px-1 tui-no-underline tui-text-coal-900 tui-min-w-0">
            <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand_logo.png`} alt="" width={32} height={32} priority className="tui-shrink-0" />
            <Text as="span" size="lg" weight="bold" className={`tui-truncate ${styles.label}`}>
              Workspace
            </Text>
          </Link>
          <span className={styles.mobileOnly}>
            <Button
              variant="plain"
              size="xl"
              iconOnly
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              leadingIcon={<Icon name="close" size="2xl" />}
            />
          </span>
        </div>
        <nav className="tui-flex tui-flex-col tui-gap-1">
          {items.map(([label, icon, href]) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? label : undefined}
                onClick={() => setMobileOpen(false)}
                className={`${styles.item} tui-flex tui-items-center tui-gap-3 tui-px-3 tui-py-2 tui-rounded-md tui-text-sm tui-font-medium tui-no-underline tui-transition-colors tui-outline-none focus-visible:tui-ring-2 ${
                  active
                    ? "tui-bg-indigo-600 tui-text-white hover:tui-bg-indigo-700 hover:tui-text-white"
                    : "tui-text-coal-700 hover:tui-bg-indigo-50 hover:tui-text-indigo-700"
                }`}
              >
                <Icon name={icon} size="2xl" />
                <span className={styles.label}>{label}</span>
                <span className={styles.tip} aria-hidden="true">{label}</span>
              </Link>
            );
          })}
        </nav>
        {category && (
          <div className="tui-mt-auto tui-pt-3 tui-border-t-1 tui-border-coal-200">
            {/* Plain anchor: the master is a different app, so this is a full page load. */}
            <a
              href={`/${category}`}
              aria-label={collapsed ? "Back to all templates" : undefined}
              className={`${styles.item} tui-flex tui-items-center tui-gap-3 tui-px-3 tui-py-2 tui-rounded-md tui-text-sm tui-font-medium tui-no-underline tui-text-coal-700 tui-transition-colors tui-outline-none hover:tui-bg-indigo-50 hover:tui-text-indigo-700 focus-visible:tui-ring-2`}
            >
              <Icon name="arrow_back" size="2xl" />
              <span className={styles.label}>Back to all templates</span>
              <span className={styles.tip} aria-hidden="true">Back to all templates</span>
            </a>
          </div>
        )}
      </aside>
    </>
  );
}

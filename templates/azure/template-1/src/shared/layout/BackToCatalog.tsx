"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Popover, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import styles from "./BackToCatalog.module.css";

/**
 * Floating circle button, bottom-right, that returns to the master catalog (all templates).
 * Same spot and look as the "Back to TantuUI" button on the master page. Only shown under the
 * master app (base path /<category>/<id>); standalone the base path is empty and it is hidden.
 */
export function BackToCatalog() {
  const ref = useRef<HTMLButtonElement>(null);
  const [tip, setTip] = useState(false);
  const underMaster = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").split("/").filter(Boolean).length > 0;
  // Lets bottom-right content (full-screen table pagers) keep clear of the button
  useEffect(() => {
    if (!underMaster) return;
    const root = document.documentElement;
    root.style.setProperty("--catalog-fab-space", "3.5rem");
    return () => { root.style.removeProperty("--catalog-fab-space"); };
  }, [underMaster]);
  if (!underMaster) return null;
  return (
    <>
      {/* The master is a different app, so this is a full page load. */}
      <Button
        ref={ref}
        intent="primary"
        size="lg"
        iconOnly
        className={styles.fab}
        aria-label="Back to all templates"
        leadingIcon={<Icon name="arrow_back" size="2xl" />}
        // "/" is the master catalog on the same origin, outside this app's basePath, so it must be a full page load.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        onClick={() => window.location.assign("/")}
        onMouseEnter={() => setTip(true)}
        onMouseLeave={() => setTip(false)}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
      />
      <Popover triggerRef={ref} isOpen={tip} placement="left" offset={8} closeOnOutsideClick={false} closeOnEscape={false}>
        <Text as="span" size="xs" weight="medium" color="white" className={styles.tip}>Back to all templates</Text>
      </Popover>
    </>
  );
}

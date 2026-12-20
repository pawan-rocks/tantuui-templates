"use client";
import { useCallback, useSyncExternalStore } from "react";

/**
 * True while the CSS media query matches. `serverValue` is used during prerender
 * (no window), so pick the value that avoids a layout jump for most visitors.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

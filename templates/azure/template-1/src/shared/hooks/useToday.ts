"use client";
import { useSyncExternalStore } from "react";
import { BUILD_DAY, toIso } from "@/shared/utils/day";

function subscribe(cb: () => void) {
  // Pick up a new day after midnight or when the tab comes back into view
  const id = window.setInterval(cb, 60_000);
  document.addEventListener("visibilitychange", cb);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", cb);
  };
}

/**
 * Today's date as "yyyy-mm-dd". During prerender and hydration this is the build day,
 * so the static HTML matches; right after hydration React re-renders with the real date.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => toIso(new Date()), () => BUILD_DAY);
}

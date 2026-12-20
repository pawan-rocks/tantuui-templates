"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Applies query parameters that another page linked here with (e.g. `/team/?member=Aarav%20Joshi`),
 * then removes them from the URL. The page state is the source of truth afterwards, and
 * Back still returns to the page the user came from. Needs a <Suspense> boundary above it.
 */
export function useUrlParams(apply: (params: URLSearchParams) => void) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  const key = params.toString();
  useEffect(() => {
    if (!key) return;
    applyRef.current(new URLSearchParams(key));
    router.replace(pathname, { scroll: false });
  }, [key, pathname, router]);
}

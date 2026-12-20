"use client";
import { useSyncExternalStore } from "react";
import { Text } from "@/shared/ui";
import { IST_TIMEZONE, getGreeting, getHourInTimeZone } from "@/shared/utils";

// Re-check every minute so an open tab switches greeting at the boundary.
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

export function Greeting({ name }: { name: string }) {
  // The page is prerendered at build time, so the server snapshot is neutral;
  // the browser replaces it with the IST-based greeting after hydration.
  const greeting = useSyncExternalStore(subscribe, () => getGreeting(getHourInTimeZone(IST_TIMEZONE)), () => "Hello");
  return (
    <Text as="h2" size="3xl" weight="bold">
      {greeting}, {name}
    </Text>
  );
}

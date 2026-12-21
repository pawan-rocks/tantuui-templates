import { useEffect, useState } from "react";

/** Counts down from `seconds` and restarts when it reaches zero, so the demo timer never expires. */
export function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => (s <= 1 ? seconds : s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [seconds]);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { h: pad(Math.floor(left / 3600)), m: pad(Math.floor((left % 3600) / 60)), s: pad(left % 60) };
}

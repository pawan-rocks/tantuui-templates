/**
 * Calendar-day helpers on "yyyy-mm-dd" strings in local time.
 * Plain strings avoid timezone shifts and are safe to compare with < and >.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Local midnight today, for DatePicker minDate. */
export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, n: number): string {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
}

/** Whole days from a to b (b - a). Uses UTC so DST changes don't produce fractions. */
export function diffDays(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}

/** Monday of the week containing iso. */
export function weekStart(iso: string): string {
  const day = fromIso(iso).getDay();
  return addDays(iso, day === 0 ? -6 : 1 - day);
}

/** "01 Aug 2026" */
export function formatDayLong(iso: string): string {
  const [y, m, d] = iso.split("-");
  const month = MONTHS[Number(m) - 1];
  return month ? `${d} ${month} ${y}` : iso;
}

/** "Aug 1" */
export function formatDayShort(iso: string): string {
  const d = fromIso(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** "Mon" */
export function formatWeekday(iso: string): string {
  return WEEKDAYS[fromIso(iso).getDay()];
}

/**
 * Day the static HTML was built (set in next.config.ts). Pages hydrate with this
 * value and then switch to the visitor's real date (see useToday).
 */
export const BUILD_DAY: string = process.env.NEXT_PUBLIC_BUILD_DAY || toIso(new Date());

/** "10:15" -> "10:15 AM" */
export function formatClock(t: string): string {
  const [h, min] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(min).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** "Today", "Yesterday" or "29 Aug 2026" */
export function relativeDay(iso: string, today: string): string {
  const d = diffDays(iso, today);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  return formatDayLong(iso);
}

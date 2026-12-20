export const IST_TIMEZONE = "Asia/Kolkata";

/** Hour of day (0-23) in the given IANA timezone. */
export function getHourInTimeZone(timeZone: string, date: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(date));
}

/** 5-11 morning, 12-16 afternoon, otherwise evening. */
export function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  return "Good Evening";
}

/** "Aug 19" style label used on task cards. */
export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

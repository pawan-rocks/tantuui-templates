"use client";
import { useToday } from "@/shared/hooks/useToday";
import { addDays, formatDayLong, formatDayShort, formatWeekday, weekStart } from "@/shared/utils/day";

interface DayLabelProps {
  /** Days after the anchor (negative = before) */
  offset: number;
  /** Count from today (default) or from Monday of the current week */
  from?: "today" | "week";
  /** short "Aug 19", long "19 Aug 2026", weekday "Mon" */
  format?: "short" | "long" | "weekday";
}

/** A date relative to today, for mock data. Usable from Server Components. */
export function DayLabel({ offset, from = "today", format = "short" }: DayLabelProps) {
  const today = useToday();
  const iso = addDays(from === "week" ? weekStart(today) : today, offset);
  const text = format === "long" ? formatDayLong(iso) : format === "weekday" ? formatWeekday(iso) : formatDayShort(iso);
  return <time dateTime={iso}>{text}</time>;
}

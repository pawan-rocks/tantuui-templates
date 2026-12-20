"use client";
import { Button, DatePicker, type DatePickerPreset } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useMemo } from "react";
import { addDays, fromIso } from "@/shared/utils/day";
import { HISTORY_DAYS, longDate } from "../data";
import { useAnalytics } from "../AnalyticsContext";

function buildPresets(today: string): DatePickerPreset[] {
  const end = fromIso(today);
  const last = (n: number) => ({ start: fromIso(addDays(today, -(n - 1))), end });
  const monthStart = new Date(end.getFullYear(), end.getMonth(), 1);
  return [
    { label: "Last 7 days", range: last(7) },
    { label: "Last 30 days", range: last(30) },
    { label: "This month", range: { start: monthStart, end } },
    // Day 0 of this month = last day of the previous one
    { label: "Last month", range: { start: new Date(end.getFullYear(), end.getMonth() - 1, 1), end: new Date(end.getFullYear(), end.getMonth(), 0) } },
    { label: "Last 90 days", range: last(90) },
  ];
}

/** Date range for every chart on the page. */
export function AnalyticsDateRange() {
  const { today, start, end, setRange } = useAnalytics();
  const presets = useMemo(() => buildPresets(today), [today]);
  const desktop = useMediaQuery("(min-width: 768px)", true);
  return (
    <div role="group" aria-label="Date range">
    <DatePicker
      isRange
      size="md"
      rangeStart={start}
      rangeEnd={end}
      className="tui-bg-white"
      minDate={fromIso(addDays(today, -(HISTORY_DAYS - 1)))}
      maxDate={fromIso(today)}
      // The preset sidebar doesn't fit beside the calendar on phones
      presets={desktop ? presets : false}
      formatRange={(s, e) => `${longDate(s)} – ${longDate(e)}`}
      onRangeChange={(s, e) => {
        // Wait for both ends; ignore clears so charts always have a range
        if (s && e) setRange(s, e);
      }}
    />
    </div>
  );
}

export function AnalyticsHeaderActions() {
  const { openExport } = useAnalytics();
  return (
    <>
      {/* Below xl the header is too narrow; the range moves into the page (see AnalyticsPage) */}
      <div className="tui-hidden xl:tui-block tui-w-72">
        <AnalyticsDateRange />
      </div>
      <Button intent="indigo" size="md" leadingIcon={<Icon name="download" />} aria-label="Export" aria-haspopup="dialog" onClick={openExport}>
        {/* Icon only on phones */}
        <span className="tui-hidden sm:tui-inline">Export</span>
      </Button>
    </>
  );
}

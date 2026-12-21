import { useMemo, useState } from "react";
import { Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterSelect } from "../../components/common/FilterToolbar";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { EventCalendar, type TuiCalendarEvent } from "../../components/data-display/EventCalendar";
import { holidayRegions } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { addDays, formatWeekdayDate, parseISO } from "../../lib/format";
import type { Holiday } from "../../types";

const TYPES = {
  Public: { label: "Public", color: "success" },
  Company: { label: "Company", color: "indigo" },
  Optional: { label: "Optional", color: "warning" },
} as const;

const isType = (t: unknown): t is Holiday["type"] => typeof t === "string" && t in TYPES;

/** Calendar event (from the event form) -> holiday. Region is the event's location. */
function toHoliday(e: TuiCalendarEvent, previous?: Holiday): Holiday {
  return {
    id: previous?.id ?? e.id ?? `hol-${Date.now()}`,
    name: e.title || previous?.name || "Holiday",
    date: e.start.slice(0, 10),
    type: isType(e.type) ? e.type : previous?.type ?? "Company",
    region: e.location?.trim() || previous?.region || "All regions",
  };
}

export function HolidaysPage() {
  const { holidays, upsertHoliday, removeHoliday } = useDemoData();
  const [view, setView] = useState<"month" | "list">("month");
  const [region, setRegion] = useState("");

  const filtered = useMemo(
    () => holidays.filter((h) => !region || h.region === region || h.region === "All regions").sort((a, b) => a.date.localeCompare(b.date)),
    [region, holidays],
  );
  const events = useMemo<TuiCalendarEvent[]>(
    () => filtered.map((h) => ({ id: h.id, title: h.name, type: h.type, description: `${h.type} holiday`, location: h.region, allDay: true, start: h.date, end: addDays(h.date, 1) })),
    [filtered],
  );
  const columns: DataColumn<Holiday>[] = [
    { key: "name", title: "Holiday", dataIndex: "name", sorter: true },
    { key: "date", title: "Date", dataIndex: "date", sorter: true, render: (v: string) => formatWeekdayDate(v) + `, ${parseISO(v).getFullYear()}` },
    { key: "region", title: "Region", dataIndex: "region" },
    { key: "type", title: "Type", dataIndex: "type", render: (v: string) => <StatusBadge status={v} /> },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Holidays" description="Company and regional holidays for 2026." />
      <section className="card">
        <div className="cal-toolbar">
          <div className="seg" role="group" aria-label="Holiday view">
            {([["month", "Calendar"], ["list", "List"]] as const).map(([v, l]) => (
              <button key={v} type="button" aria-pressed={view === v} className={`seg__btn ${view === v ? "seg__btn--active" : ""}`} onClick={() => setView(v)}>{l}</button>
            ))}
          </div>
          <FilterToolbarInline region={region} setRegion={setRegion} />
        </div>
        {view === "month" ? (
          <EventCalendar
            events={events}
            eventTypes={TYPES}
            views={["month", "agenda"]}
            onEventCreate={(e) => upsertHoliday(toHoliday({ ...e, id: `hol-${Date.now()}` }))}
            onEventUpdate={(e) => upsertHoliday(toHoliday(e, holidays.find((h) => h.id === e.id)))}
            onEventDelete={(e) => removeHoliday(e.id)}
          />
        ) : (
          <DataTable<Holiday> columns={columns} rows={filtered} rowKey="id" noun="holidays" pageSize={12} emptyTitle="No holidays for this region" />
        )}
      </section>
      <Text as="p" size="xs" color="secondary">Sample holidays for illustration only.</Text>

    </div>
  );
}

function FilterToolbarInline({ region, setRegion }: { region: string; setRegion: (v: string) => void }) {
  return (
    <FilterSelect label="Region" allLabel="All regions" value={region} onChange={setRegion} options={holidayRegions.filter((r) => r !== "All regions").map((r) => ({ value: r, label: r }))} />
  );
}


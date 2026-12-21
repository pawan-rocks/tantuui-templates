import { useMemo, useRef, useState } from "react";
import { Calendar, Switch, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { DetailDrawer } from "../../components/common/Overlays";
import { KeyValues } from "../../components/common/Forms";
import { EmptyState } from "../../components/common/States";
import { TuiCalendar, type TuiCalendarEvent, type TuiCalendarUI } from "@tantuui/calendar-pro/react";
import type { TuiEventColor } from "@tantuui/calendar-pro";
import "@tantuui/calendar-pro/calendar.css";
import { TODAY } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { formatDate, formatShortDate, parseISO, toISO } from "../../lib/format";
import type { CalendarEvent, EventCategory } from "../../types";

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: "company", label: "Company event" },
  { value: "holiday", label: "Holiday" },
  { value: "interview", label: "Interview" },
  { value: "birthday", label: "Birthday" },
  { value: "leave", label: "Leave" },
];
const label = (c: EventCategory) => CATEGORIES.find((x) => x.value === c)?.label ?? c;

const CATEGORY_COLOR: Record<EventCategory, TuiEventColor> = {
  // Theme colours (see theme.generated.css); holidays keep the semantic success colour.
  company: "var(--atlas-c1-600)",
  holiday: "success",
  interview: "var(--atlas-c2-600)",
  birthday: "var(--atlas-c3-600)",
  leave: "var(--atlas-c4-600)",
};
const EVENT_TYPES = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, { label: c.label, color: CATEGORY_COLOR[c.value] }]),
);
const toCalEvent = (e: CalendarEvent): TuiCalendarEvent =>
  e.time
    ? { id: e.id, title: e.title, type: e.category, description: e.description, start: `${e.date}T${e.time}`, end: `${e.date}T${addHour(e.time)}` }
    : { id: e.id, title: e.title, type: e.category, description: e.description, allDay: true, start: e.date, end: e.date }; // all-day `end` is the last day, inclusive
const fromCalEvent = (e: TuiCalendarEvent, id = e.id): CalendarEvent => ({
  id,
  title: e.title,
  category: (e.type as EventCategory) ?? "company",
  date: e.start.slice(0, 10),
  time: e.allDay ? undefined : e.start.slice(11, 16) || undefined,
  description: e.description ?? "",
});
function addHour(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h >= 23 ? "23:59" : `${String(h + 1).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
export function CalendarPage() {
  const { events, addEvent, updateEvent, removeEvent } = useDemoData();
  const [anchor, setAnchor] = useState(TODAY);
  const [hidden, setHidden] = useState<Set<EventCategory>>(new Set());
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const calRef = useRef<TuiCalendarUI>(null);
  /** "Coming up": open the calendar's own event popup (view, then Edit / Delete), on that event's date. */
  const openFromList = (e: CalendarEvent) => {
    setAnchor(e.date);
    // Let the calendar move to the date first, so the popup opens next to the event
    requestAnimationFrame(() => {
      if (!calRef.current?.openEvent(e.id, parseISO(e.date))) setSelected(e); // not on the calendar (hidden category): read-only drawer
    });
  };
  const visible = events.filter((e) => !hidden.has(e.category));
  const calEvents = useMemo(() => visible.map(toCalEvent), [visible]);
  const anchorDate = useMemo(() => parseISO(anchor), [anchor]);
  const upcoming = useMemo(() => visible.filter((e) => e.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5), [visible]);
  const toggle = (c: EventCategory) => setHidden((s) => { const n = new Set(s); n.has(c) ? n.delete(c) : n.add(c); return n; });

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Calendar" description="Company events, holidays, interviews, birthdays and leave." />
      <div className="cal-layout">
      <section className="card cal-layout__main">
        <div className="cal-filters" role="group" aria-label="Event categories">
          {CATEGORIES.map((c) => (
            <span key={c.value} className="cal-filters__item">
              <span className="cal-filters__dot" style={{ background: CATEGORY_COLOR[c.value] === "success" ? "var(--tui-color-success-600)" : CATEGORY_COLOR[c.value] }} aria-hidden="true" />
              <Switch intent="primary" size="sm" label={c.label} checked={!hidden.has(c.value)} onChange={() => toggle(c.value)} />
            </span>
          ))}
        </div>
        <TuiCalendar
          ref={calRef}
          view="month"
          views={["month", "week", "agenda"]}
          date={anchorDate}
          weekStartsOn={1}
          height="760px"
          events={calEvents}
          eventTypes={EVENT_TYPES}
          toolbar={{ left: "today prev,next title", right: "newEvent month,week,agenda" }}
          creatable
          editable
          // Clicking an event shows a read-only summary first (Edit / Delete / Close in its header); Edit opens the form.
          eventFormMode="view"
          onDateChange={(d) => setAnchor(toISO(d))}
          onEventCreate={(e) => addEvent(fromCalEvent(e, `ev-${Date.now()}`))}
          onEventUpdate={(e) => updateEvent(fromCalEvent(e))}
          onEventDelete={(e) => removeEvent(e.id)}
        />
      </section>
      <aside className="tui-flex tui-flex-col cal-layout__side" aria-label="Date navigator">
        <section className="card">
          <Calendar
            className="cal-layout__nav"
            intent="primary"
            isBorderless
            weekStartsOn={1}
            value={parseISO(anchor)}
            month={parseISO(anchor)}
            today={parseISO(TODAY)}
            onSelect={(d) => setAnchor(toISO(d))}
            onMonthChange={(d) => setAnchor(toISO(new Date(d.getFullYear(), d.getMonth(), 1)))}
          />
        </section>
        <section className="card">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">Coming up</Text></div>
          <div className="list">
            {upcoming.length === 0 && <EmptyState title="Nothing scheduled" icon="calendar" />}
            {upcoming.map((e) => (
              <button key={e.id} type="button" className="list__item list__item--link" onClick={() => openFromList(e)}>
                <div className="list__main">
                  <Text as="span" size="sm" weight="medium">{e.title}</Text>
                  <Text as="span" size="xs" color="secondary">{formatShortDate(e.date)}{e.time ? `, ${e.time}` : ""}</Text>
                </div>
              </button>
            ))}
          </div>
        </section>
      </aside>
      </div>
      <DetailDrawer isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.title ?? ""} subtitle={selected ? label(selected.category) : undefined}>
        {selected && (
          <>
            <KeyValues items={[
              { label: "Date", value: formatDate(selected.date) },
              { label: "Time", value: selected.time ?? "All day" },
              { label: "Category", value: label(selected.category) },
            ]} />
            <Text as="p" size="sm">{selected.description || "No description."}</Text>
          </>
        )}
      </DetailDrawer>

    </div>
  );
}

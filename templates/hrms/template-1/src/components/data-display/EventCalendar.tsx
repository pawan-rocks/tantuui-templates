import { useMemo } from "react";
import { TuiCalendar, type TuiCalendarEvent } from "@tantuui/calendar-pro/react";
import type { TuiCalendarColor, TuiCalendarView } from "@tantuui/calendar-pro";
import "@tantuui/calendar-pro/calendar.css";
import { TODAY } from "../../data/data";
import { parseISO } from "../../lib/format";

export type { TuiCalendarEvent };

export interface EventTypeDef { label: string; color: TuiCalendarColor }

/** Calendar (month, week, agenda) built on @tantuui/calendar-pro. Clicking an event opens the built-in event modal; "newEvent" adds one. */
export function EventCalendar({
  events, eventTypes, views = ["month", "week", "agenda"], view = "month", date, onEventClick, eventFormMode = "view",
  creatable = true, onEventCreate, onEventUpdate, onEventDelete,
}: {
  events: TuiCalendarEvent[];
  eventTypes: Record<string, EventTypeDef>;
  views?: TuiCalendarView[];
  view?: TuiCalendarView;
  date?: Date;
  onEventClick?: (id: string) => void;
  /** "view" (default): a click shows a read-only summary with Edit / Delete; "edit": opens the form directly. */
  eventFormMode?: "view" | "edit";
  /** Allow "+ New event" and clicking empty days. Default true. */
  creatable?: boolean;
  /** Save changes made in the event form; without these, edits only last until the calendar redraws. */
  onEventCreate?: (e: TuiCalendarEvent) => void;
  onEventUpdate?: (e: TuiCalendarEvent) => void;
  onEventDelete?: (e: TuiCalendarEvent) => void;
}) {
  const initial = useMemo(() => date ?? parseISO(TODAY), [date]);
  return (
    <TuiCalendar
      view={view}
      views={views}
      date={initial}
      weekStartsOn={1}
      height="640px"
      events={events}
      eventTypes={eventTypes}
      toolbar={{ left: "today prev,next title", right: `${creatable ? "newEvent " : ""}${views.join(",")}` }}
      creatable={creatable}
      editable
      eventFormMode={eventFormMode}
      onEventCreate={onEventCreate}
      onEventUpdate={onEventUpdate}
      onEventDelete={onEventDelete}
      onEventClick={onEventClick ? (occ) => { onEventClick(occ.event.id); return false; } : undefined}
    />
  );
}

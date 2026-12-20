"use client";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { TuiCalendar, type TuiCalendarEvent } from "@tantuui/calendar-pro/react";
import { escapeHtml } from "@tantuui/calendar-pro/dom";
import "@tantuui/calendar-pro/calendar.css";
import "./calendar.css";
import { Button, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useToday } from "@/shared/hooks/useToday";
import { avatarTone } from "@/shared/utils/avatarTone";
import { addDays, formatDayLong, fromIso, toIso, weekStart } from "@/shared/utils/day";
import { detailsHref } from "../work/board";
import { TaskListDrawer } from "../work/TaskListDrawer";
import { assigneeName, statusColor, workStatuses, type WorkItem, type WorkStatus } from "../work/data";
import { useWorkItems } from "../work/WorkItemsContext";

type Mode = "week" | "month" | "year";
const modes: { id: Mode; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK_STARTS_ON = 1;
const panel = "tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200 tui-p-4";
/** Task chips shown in a day before "+N more". Week columns are tall, month cells are short. */
const CHIP_LIMIT: Record<"week" | "month", number> = { week: 8, month: 2 };

/** Theme for the library calendar: TantuUI tokens, indigo accent like the app's buttons. */
const theme = {
  preset: "light",
  accent: "var(--tui-color-indigo-600)",
  todayBg: "var(--tui-color-indigo-50)",
  selectionBg: "var(--tui-color-indigo-100)",
  headerBg: "var(--tui-color-coal-50)",
  radius: "var(--tui-radius-md)",
  weekendBg: "var(--tui-color-coal-100)",
};
/** One colour per state; the event "type" is the state. */
const eventTypes = Object.fromEntries((Object.keys(workStatuses) as WorkStatus[]).map((s) => [s, { label: workStatuses[s].label, color: statusColor[s] }]));

interface Range {
  from: string;
  to: string;
}
const rangeOf = (mode: Mode, d: Date): Range => {
  const iso = toIso(d);
  if (mode === "week") { const from = weekStart(iso); return { from, to: addDays(from, 6) }; }
  if (mode === "month") return { from: toIso(new Date(d.getFullYear(), d.getMonth(), 1)), to: toIso(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
  return { from: `${d.getFullYear()}-01-01`, to: `${d.getFullYear()}-12-31` };
};
const inRange = (items: WorkItem[], r: Range) => items.filter((i) => i.created >= r.from && i.created <= r.to);
const shortDay = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(fromIso(iso));
const titleOf = (mode: Mode, d: Date) => {
  if (mode === "year") return String(d.getFullYear());
  if (mode === "month") return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const { from, to } = rangeOf("week", d);
  return `${shortDay(from)} – ${shortDay(to)}, ${fromIso(to).getFullYear()}`;
};
const noun = (n: number) => `${n} ${n === 1 ? "task" : "tasks"}`;

/** Round user chip for a day: initials on the same colours as the app's avatars. */
const userChip = (initials: string) => `<span class="tc-u ${avatarTone(initials)}" title="${escapeHtml(assigneeName(initials))}">${escapeHtml(initials)}</span>`;
interface DayInfo {
  n: number;
  /** Distinct assignees, most tasks first */
  users: string[];
}
/** Up to three user chips, then "+N", then the day's task count. */
const dayBadges = (info: DayInfo | undefined) =>
  info
    ? `<span class="tc-users">${info.users.slice(0, 3).map(userChip).join("")}${info.users.length > 3 ? `<span class="tc-u tc-u-more">+${info.users.length - 3}</span>` : ""}</span><span class="tc-n" title="${noun(info.n)}">${info.n}</span>`
    : "";

type Meta = { kind: "task"; id: string; assignee: string; rank: number } | { kind: "more"; day: string; n: number; rank: number };

interface ListState {
  title: string;
  items: WorkItem[];
  /** Day to preset in the Add drawer (single-day lists only) */
  day?: string;
}

/**
 * Tasks calendar. Week and month show each day's tasks as chips (with their assignee), a "+N more"
 * chip, the people working that day and a count. Year shows a count per month. Click to see the list.
 */
export function TaskCalendarView() {
  const today = useToday();
  const router = useRouter();
  const { items, openCreate } = useWorkItems();
  const [mode, setMode] = useState<Mode>("month");
  const [date, setDate] = useState<Date | null>(null);
  const [list, setList] = useState<ListState | null>(null);
  // Bumped to remount the library calendar, which also drops any view it switched to by itself
  const [reset, setReset] = useState(0);
  const lastDay = useRef<string | null>(null);
  const current = date ?? fromIso(today);

  const move = (dir: -1 | 1) => {
    const d = current;
    setDate(mode === "week" ? fromIso(addDays(toIso(d), 7 * dir)) : mode === "month" ? new Date(d.getFullYear(), d.getMonth() + dir, 1) : new Date(d.getFullYear() + dir, 0, 1));
  };

  const periods = (["week", "month", "year"] as const).map((m) => {
    const r = rangeOf(m, current);
    return { m, r, items: inRange(items, r) };
  });
  const openPeriod = (m: Mode) => {
    const p = periods.find((x) => x.m === m)!;
    setList({ title: `${m === "week" ? "Week of" : "Tasks in"} ${titleOf(m, current)}`, items: p.items });
  };
  const openDay = (day: string) => setList({ title: formatDayLong(day), items: items.filter((i) => i.created === day), day });

  // Tasks and people per day, for the chips and the badges
  const perDay = useMemo(() => {
    const map = new Map<string, WorkItem[]>();
    for (const i of items) map.set(i.created, [...(map.get(i.created) ?? []), i]);
    for (const l of map.values()) l.sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
    return map;
  }, [items]);
  const infoRef = useRef(new Map<string, DayInfo>());
  const info = useMemo(() => {
    const m = new Map<string, DayInfo>();
    for (const [day, l] of perDay) {
      const counts = new Map<string, number>();
      for (const i of l) counts.set(i.assignee, (counts.get(i.assignee) ?? 0) + 1);
      m.set(day, { n: l.length, users: [...counts].sort((a, b) => b[1] - a[1]).map(([u]) => u) });
    }
    return m;
  }, [perDay]);
  useEffect(() => {
    infoRef.current = info;
  }, [info]);

  const limit = mode === "week" ? CHIP_LIMIT.week : CHIP_LIMIT.month;
  const events = useMemo<TuiCalendarEvent<Meta>[]>(() => {
    const out: TuiCalendarEvent<Meta>[] = [];
    for (const [day, l] of perDay) {
      for (const [idx, i] of l.slice(0, limit).entries()) {
        out.push({ id: `t-${i.id}`, title: i.title, start: day, end: day, allDay: true, type: i.status, meta: { kind: "task", id: i.id, assignee: i.assignee, rank: idx } });
      }
      if (l.length > limit) {
        out.push({ id: `more-${day}`, title: `+${l.length - limit} more`, start: day, end: day, allDay: true, color: "coal", classNames: ["tc-more"], meta: { kind: "more", day, n: l.length - limit, rank: 999 } });
      }
    }
    return out;
  }, [perDay, limit]);

  // Day headers (week) and day numbers (month) carry no date, so work it out from their position
  const rememberDay = (e: MouseEvent<HTMLElement>) => {
    const t = e.target as HTMLElement;
    const head = t.closest(".tcal-dayhead");
    const num = t.closest(".tcal-month__day");
    if (head?.parentElement) {
      const idx = [...head.parentElement.querySelectorAll(".tcal-dayhead")].indexOf(head);
      lastDay.current = addDays(rangeOf("week", current).from, idx);
    } else if (num) {
      const row = num.closest(".tcal-month__week");
      const idx = row ? [...row.querySelectorAll(".tcal-month__day")].indexOf(num) : -1;
      lastDay.current = row?.querySelectorAll<HTMLElement>(".tcal-band__cell")[idx]?.dataset.date ?? null;
    }
  };

  return (
    <>
      <main className="tc-main tui-flex tui-flex-col tui-gap-3 tui-p-4 md:tui-px-6">
        <div className="tui-flex tui-flex-wrap tui-items-center tui-justify-between tui-gap-3">
          <div className="tui-flex tui-items-center tui-gap-2">
            <Button variant="outline" size="sm" onClick={() => setDate(null)}>Today</Button>
            <Button variant="outline" size="sm" aria-label={`Previous ${mode}`} onClick={() => move(-1)}><Icon name="chevron_left" size="sm" /></Button>
            <Button variant="outline" size="sm" aria-label={`Next ${mode}`} onClick={() => move(1)}><Icon name="chevron_right" size="sm" /></Button>
            <Text as="h2" size="lg" weight="semibold" className="tui-ml-2" aria-live="polite">{titleOf(mode, current)}</Text>
          </div>
          <div role="group" aria-label="Calendar range" className="tui-flex tui-gap-1 tui-p-1 tui-rounded-lg tui-bg-white tui-border-1 tui-border-coal-200">
            {modes.map((m) => (
              <Button key={m.id} size="sm" aria-pressed={mode === m.id} variant={mode === m.id ? "solid" : "plain"} intent={mode === m.id ? "indigo" : "coal"} onClick={() => setMode(m.id)}>
                {m.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="tui-flex tui-flex-wrap tui-items-center tui-justify-between tui-gap-x-4 tui-gap-y-2">
          <ul className="tui-flex tui-flex-wrap tui-gap-2 tui-m-0 tui-p-0 tui-list-none" aria-label="Task totals">
            {periods.map((p) => (
              <li key={p.m}>
                <Button variant={mode === p.m ? "solid" : "outline"} intent={mode === p.m ? "indigo" : "coal"} size="sm" aria-haspopup="dialog" onClick={() => openPeriod(p.m)}>
                  This {p.m}: {noun(p.items.length)}
                </Button>
              </li>
            ))}
          </ul>
          <ul className="tui-flex tui-flex-wrap tui-gap-x-3 tui-gap-y-1 tui-m-0 tui-p-0 tui-list-none" aria-label="State colours">
            {(Object.keys(workStatuses) as WorkStatus[]).map((s) => (
              <li key={s} className="tui-flex tui-items-center tui-gap-1">
                <span aria-hidden="true" className="tc-dot" style={{ background: `var(--tui-color-${statusColor[s]}-600)` }} />
                <Text as="span" size="2xs" color="secondary">{workStatuses[s].label}</Text>
              </li>
            ))}
          </ul>
        </div>

        {mode === "year" ? (
          <section aria-label="Tasks per month" className={`${panel} tc-year`}>
            <ul className="tui-grid tui-grid-cols-2 md:tui-grid-cols-3 xl:tui-grid-cols-4 tui-gap-3 tui-m-0 tui-p-0 tui-list-none">
              {MONTHS.map((name, m) => {
                const year = current.getFullYear();
                const mine = inRange(items, rangeOf("month", new Date(year, m, 1)));
                const isNow = today.startsWith(`${year}-${String(m + 1).padStart(2, "0")}`);
                return (
                  <li key={name}>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={`${name} ${year}: ${noun(mine.length)}`}
                      onClick={() => setList({ title: `${name} ${year}`, items: mine })}
                      className={`tc-month tui-w-full tui-flex tui-flex-col tui-items-start tui-gap-1 tui-p-4 tui-rounded-lg tui-border-1 tui-cursor-pointer hover:tui-bg-indigo-50 ${isNow ? "tui-border-indigo-400 tui-bg-indigo-50" : "tui-border-coal-200 tui-bg-white"}`}
                    >
                      <Text as="span" size="sm" weight="semibold">{name}</Text>
                      <Text as="span" size="3xl" weight="bold" className={mine.length ? "tui-text-indigo-700" : "tui-text-coal-400"}>{mine.length}</Text>
                      <Text as="span" size="2xs" color="secondary">{mine.length === 1 ? "task" : "tasks"}</Text>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <section aria-label="Task calendar" className={`${panel} tc-cal ${mode === "week" ? "tc-week" : ""}`} onClickCapture={rememberDay}>
            <TuiCalendar<Meta>
              key={`${mode}-${reset}`}
              view={mode}
              date={current}
              views={["week", "month"]}
              toolbar={false}
              events={events}
              eventTypes={eventTypes}
              theme={theme}
              weekStartsOn={WEEK_STARTS_ON}
              weekendDays={[0, 6]}
              eventForm={false}
              editable={false}
              height="fill"
              eventOrder={(a, b) => (a.event.meta?.rank ?? 0) - (b.event.meta?.rank ?? 0)}
              templates={{
                event: ({ event }) => {
                  const m = event.meta;
                  if (!m) return escapeHtml(event.title);
                  if (m.kind === "more") return `<span class="tc-more-t">${escapeHtml(event.title)}</span>`;
                  return `<span class="tc-u ${avatarTone(m.assignee)}" title="${escapeHtml(assigneeName(m.assignee))}">${escapeHtml(m.assignee)}</span><span class="tc-t">${escapeHtml(event.title)}</span>`;
                },
                monthDay: ({ date: d, isToday }) =>
                  `<span class="tcal-month__num${isToday ? " tc-today" : ""}">${d.getDate()}</span>${dayBadges(infoRef.current.get(toIso(d)))}`,
                dayHeader: ({ date: d, weekday }) =>
                  `<span class="tcal-dayhead__dow">${escapeHtml(weekday)}</span><span class="tcal-dayhead__num">${d.getDate()}</span><span class="tc-badges">${dayBadges(infoRef.current.get(toIso(d)))}</span>`,
              }}
              onEventClick={(occ) => {
                const m = occ.event.meta;
                if (m?.kind === "task") router.push(detailsHref(m.id));
                else if (m?.kind === "more") openDay(m.day);
                return false;
              }}
              // The library jumps to its Day view when a day header is clicked. Show that day's tasks instead.
              onViewChange={(v) => {
                if (v === mode) return;
                setTimeout(() => {
                  const day = lastDay.current;
                  setReset((n) => n + 1);
                  if (day) openDay(day);
                }, 0);
              }}
              onSlotClick={(slot) => {
                openCreate(toIso(slot.start));
                return false;
              }}
            />
          </section>
        )}
      </main>
      <TaskListDrawer
        title={list?.title ?? ""}
        subtitle={list ? noun(list.items.length) : undefined}
        items={list?.items ?? null}
        onClose={() => setList(null)}
        onAdd={() => {
          const d = list?.day;
          setList(null);
          openCreate(d);
        }}
      />
    </>
  );
}

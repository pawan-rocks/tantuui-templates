# HRMS time frame and calendar: features missing from `@tantuui/calendar`

Compared with common HRMS products, FullCalendar (timeline) and Google Calendar. Library version checked: `@tantuui/calendar@0.0.2`.

**How to read this**
- "Missing" means I found no option, type or README section for it. I searched `README.md`, `CUSTOMIZING.md` and `dist/**/*.d.ts`. I did not test every combination, so confirm before you start on one.
- Related bugs found while building the page are in `docs/calendar-lib-issues.md`.
- Priority: **P1** most HRMS screens need it, **P2** common, **P3** nice to have.

## Reference products and docs

Content below is paraphrased from these pages.

- [WorkDo HRM attendance guide](https://workdo.io/documents/hrm-attendance-management/): a day is Present, Absent or Half Day, based on hours worked.
- [Odoo HRMS dashboard docs (SDLC Corp)](https://docs.sdlccorp.com/docs/hrms-dashboard/usage/dashboard-overview/): month grid where each day cell shows a status label and time info, plus a colour legend with status counts.
- [Horilla monthly summary](https://docs.horilla.com/hr/functional/v2/attendance/monthly-summary): Present, half day (0.5) and Absent or Short Hours decided by thresholds. Working days exclude holidays and company leaves.
- [Vitextra team absence calendar](https://vitextra.com/en/support/kb/10341): colour shows the absence type, hatching shows a request that is not yet approved, grey hides a private type, and marks show half days, non-working days, holidays and today.
- [frappe/hrms shift management](https://www.greptile.com/grepository/frappe/hrms/docs/attendance-and-shift-management): shift types with start and end time, a holiday list, check-in matching rules, thresholds for Present, Half Day and Absent, plus late entry, early exit and overtime.
- [Plumm attendance widgets](https://www.heyplumm.com/knowledge-base/attendance-overview-widgets-for-managers): a per-person month calendar with on time, late, missing and leave.
- [Sellerlogic HR calendar](https://docs.scs.sellerlogic.com/en/hr/calendar/): a team calendar (month, week, list) with toggles for absences, shifts, holidays, birthdays, anniversaries and Google events. It has a sidebar filter by employee and a department selector.
- [Oracle PeopleSoft employee calendar](https://docs.oracle.com/en/applications/peoplesoft/human-capital-management/9.2.056/peoplesoft-absence-management/using-fluid-employee-calendar-view.html): shows absence, schedule, training, holidays, work anniversaries and birthdays.
- [PitchNHire shift scheduling](https://www.pitchnhire.com/hrms/features/shift-scheduling): shift swap requests with manager approval, week-offs and holidays per location, and coverage gaps visible before the week starts.
- [LeaveBoard calendar feeds](https://leaveboard.com/support/management-calendar-integration/): calendar feeds for personal leave, team leave, office absences and company time off.
- [MayankChowdhary/HRMS-Flutter](https://github.com/MayankChowdhary/HRMS-Flutter): check-in and check-out, attendance as a chart and a table, and requests for regularization.
- [FullCalendar timeline view](https://fullcalendar.io/docs/timeline-view), [slotHeaderFormat](https://fullcalendar.io/docs/slotHeaderFormat) (several header tiers), [resourceColumns](https://fullcalendar.io/docs/resourceColumns), [resourceGroupField](https://fullcalendar.io/docs/resourceGroupField), [eventResourceEditable](https://fullcalendar.io/docs/eventResourceEditable) and [vertical resource view](https://fullcalendar.io/docs/vertical-resource-view).
- Google Calendar help: [working hours and location](https://support.google.com/calendar/answer/7638168), [focus time](https://support.google.com/calendar/answer/11190973), and the developer guide for [focus time, out of office and working location events](https://developers.google.com/workspace/calendar/api/guides/calendar-status). Also [keyboard shortcuts](https://tutorialtactic.com/blog/google-calendar-shortcuts/) and [secondary time zone](https://www.praiz.io/blog/10-google-calendar-features-that-will-make-you-more-productive).

## What the library already covers

These work today, so they are not on the gap list.

| HRMS need | Library feature |
| --- | --- |
| Week-off / weekend shading | `weekendDays`, theme `weekendBg` |
| Working hours band | `businessHours`, `slotMinTime`, `slotMaxTime` (not for timeline Week, see the issues doc, #2) |
| Holidays as shaded time | `display: "background"` events |
| Recurring shifts and meetings | RFC 5545 `recurrence` with `exdates`, `rdates`, `rrule` |
| Per-employee rows | Resources and timeline views (Pro) |
| Calendar feeds in and out | iCalendar and Google sources, `ui.exportICS()` |
| Time zones, work week | `timeZone`, `hiddenDays` |
| Week numbers | `weekNumbers` |
| Print layout | `ui.print()` (Pro) |
| Recurring-event edit scope (this, this and following, all) | built in (`recurringEditMode`) |
| Several views, custom day count, year layouts, list views | `views`, `dayCount`, `year*`, `list*` |
| Drag between resources, per-resource colour, nested resources | Pro timeline and resource views (README only, not run) |
| FullCalendar-style API | `TuiFullCalendar` compatibility layer |
| Custom day-cell content | `templates.monthDay`, `templates.dayHeader`, `eventContent` |

## Gaps

### A. Attendance status on the calendar

| # | Missing feature | HRMS example | Priority | Workaround today |
| --- | --- | --- | --- | --- |
| A1 | **Per-day status cells** (Present, Absent, Half day, Late, Leave, WFH, Holiday, Week-off) with a built-in colour per status | Odoo and Plumm month grids | P1 | Draw statuses with `templates.monthDay` and background events. All styling is manual |
| A2 | **Legend with status counts** under or beside the calendar | Odoo legend with counts | P1 | Build our own legend |
| A3 | **Month summary totals** (present days, absent days, leaves, holidays, worked hours, overtime) | Horilla, Odoo | P1 | Compute from events by hand |
| A4 | **Half-day marker** on a day cell or event (first half, second half) | Vitextra half-day mark | P2 | Use two small events |
| A5 | **Pending (not approved) style** built in, such as hatching | Vitextra hatching | P2 | CSS class per event, as the Time frame page does |
| A6 | **Late, early exit and overtime flags** on punch events, with thresholds from a shift | frappe/hrms shift type | P2 | None. Compute outside and put it in the title |
| A7 | **Work-hours total per day or week** in the header or footer of the grid | Most timesheets | P2 | Custom `templates.dayHeader` |

### B. Team and employee views

| # | Missing feature | HRMS example | Priority | Workaround today |
| --- | --- | --- | --- | --- |
| B1 | **Toggleable layers** (absences, shifts, holidays, birthdays, anniversaries, external events) with one switch per layer | Sellerlogic team tab, Oracle | P1 | Filter events in our own toolbar with `customButtons` |
| B2 | **Employee and department filter** in the toolbar or a sidebar | Sellerlogic | P1 | Our own dropdown, as on the Attendance tab |
| B3 | **"Who is out" panel** for a selected day or range | LeaveBoard, leave tools | P2 | Our own list |
| B4 | **Birthday and work-anniversary** event kinds with an icon, with a yearly recurrence helper | Oracle, Sellerlogic | P3 | Yearly recurrence plus emoji in `eventTypes` |
| B5 | **Month grid per employee** (rows are employees, columns are days of the month, a status in each cell) | Most attendance sheets | P1 | `resourceDayGridMonth` is Pro, and its cells hold events, not statuses |
| B6 | **Attendance sheet export** (CSV and PDF of the visible range) | Every HRMS | P2 | `customButtons` plus manual CSV. `ui.print()` is Pro |
| B7 | **Overlapping events in a crowded time grid** do not shrink to unreadable widths | Team calendars with many people | P1 | See the issues doc, #8 |

### C. Leave and requests

| # | Missing feature | HRMS example | Priority | Workaround today |
| --- | --- | --- | --- | --- |
| C1 | **Leave request form** in place of the generic event form: type, dates, half day, reason, balance | Every HRMS | P1 | Our own `LeaveModal` |
| C2 | **Leave balance and working-day count** shown while choosing dates, skipping week-offs and holidays | Horilla, Zoho People | P1 | We count weekdays only. Holidays are not excluded |
| C3 | **Conflict warnings**: overlap with your own leave, with a holiday, or with team coverage rules | Zoho People holiday-aware approvals | P2 | We check overlap with your own leaves only |
| C4 | **Approval workflow state** on events (pending, approved, rejected) with approve and reject actions | Vitextra, shift swaps | P1 | Fields in `meta` and our own buttons |
| C5 | **Attendance regularization request** from a day cell: missed punch, wrong time, reason | HRMS-Flutter | P2 | Not built |
| C6 | **Comp-off, permission and short-leave** types with partial-day durations | Common in Indian HRMS | P3 | Event types by hand |

### D. Punch, shift and roster

| # | Missing feature | HRMS example | Priority | Workaround today |
| --- | --- | --- | --- | --- |
| D1 | **Punch session event type** with in, out, break and worked hours, shown as one block | Every attendance screen | P1 | Our own `punchEvents` helper |
| D2 | **Multiple punches in one day** (in, out, in, out) summed and shown together | Break tracking | P2 | Several events |
| D3 | **Shift definitions** (start, end, grace period, week-offs) assigned to employees, and shown as a band behind punches | frappe/hrms | P1 | `businessHours` applies to the whole calendar, not per employee |
| D4 | **Per-employee or per-location week-offs and holidays** | PitchNHire | P1 | `weekendDays` is global, so one holiday list per calendar |
| D5 | **Roster editor**: drag a shift onto an employee and day, copy last week, swap requests | PitchNHire | P2 | Timeline drag works but only with a Pro key |
| D6 | **Coverage indicator**: staffing count versus the minimum per day or shift | PitchNHire | P3 | Not available |
| D7 | **Overnight shifts in a free tier view** | Night shifts | P2 | Only `timelineDay` with Pro |
| D8 | **Geo and device source** on a punch (office, WFH, biometric, location) | Mobile HRMS apps | P3 | Store in `meta` |

### E. Calendar integration and display

| # | Missing feature | Priority | Note |
| --- | --- | --- | --- |
| E1 | **Official holiday list source**: a feed per country or state that fills background events and week-offs | P2 | iCalendar feeds work, but nothing HRMS-specific is built in |
| E2 | **Mobile layout**: Day or Agenda by default on phones, and a compact month | P2 | We handled it per page, not in the library |
| E3 | **TantuUI `intent` colours** so the calendar matches the app's buttons (dark mode itself works) | P2 | See the issues doc, #12 and gap I3 below |
| E4 | **Read-only details popover** | P1 | See the issues doc, #7 |
| E5 | **Accessibility of status colour**: a text or icon cue in addition to colour on day cells | P2 | Needed for A1 |

### F. Timeline gaps compared with FullCalendar

FullCalendar's timeline is a paid Scheduler feature. The Pro timeline in this library is the closest match. Everything here comes from the README and types, because the Pro timeline never rendered with the current key.

| # | Missing feature | FullCalendar option | Priority | Note |
| --- | --- | --- | --- | --- |
| F1 | **Working hours limit every timeline view**, including week, so a 9 to 6 range hides the rest of each day | `slotMinTime` and `slotMaxTime` in timeline views | P1 | Same as issues doc #2. Needed for attendance timelines |
| F2 | **Several header tiers** (for example month, then day, then hour) | `slotHeaderFormat` as an array | P2 | Not found in README or types |
| F3 | **Label interval** (label every 2 hours, 4 hours, and so on) separate from slot size | `slotLabelInterval` | P3 | Not found |
| F4 | **Expand and collapse resource groups** with an initial state | `resourcesInitiallyExpanded` | P2 | Parents and children are indented, but no collapse control is documented |
| F5 | **Resource ordering** by a field | `resourceOrder` | P3 | Not found. Order is the array order |
| F6 | **Per-resource business hours**, so each employee's shift shades their own row | `businessHours` on a resource | P1 | `TuiResource` has only `id`, `title`, `parentId`, `color`, `hidden`, `meta`. Same as gap D3 |
| F7 | **Per-resource edit locks and constraints** (for example one row is read-only, or events must stay within a resource's hours) | `eventResourceEditable`, `eventConstraint` | P2 | Only a per-event `editable` exists |
| F8 | **Minimum event width** so a 5-minute punch stays visible in a wide timeline | `eventMinWidth` | P1 | Not found. Related to issues doc #8 |
| F9 | **Navigation links**: click a date header to open that day, click a week number to open that week | `navLinks` | P2 | Not found. Only the year view opens a day |
| F10 | **Zoom control** (change slot width and duration from the toolbar) | Custom toolbar plus `slotDuration` | P3 | `timelineSlotWidth` is mount-time and has no zoom UI |
| F11 | **Resource area as a grid** (columns such as employee code, department) and merged group cells | `resourceAreaColumns`, `group: true` | P2 | The library has `resourceAreaColumns` as Pro. Merged group cells not found |
| F12 | **Resource-level background events** (for example a holiday on one employee only) | background event with `resourceId` | P2 | Not found in README. Needs checking |

### G. Event calendar gaps compared with Google Calendar

These cover the day, week, month and agenda views, plus the sidebar and settings around them.

| # | Missing feature | Google Calendar behaviour | Priority | Note |
| --- | --- | --- | --- | --- |
| G1 | **Secondary time zone column** beside the hour labels | Settings, "Display secondary time zone" | P3 | One `timeZone` only |
| G2 | **Calendar list with visibility toggles** and a colour per calendar (My calendars, Other calendars) | Left sidebar checkboxes | P1 | `calendars` carries id, name and colour, but there is no list UI or hide API. Same as gap B1 |
| G3 | **Mini month navigator** that jumps the main view | Left sidebar | P2 | Not exported by the package. The `year` view is not a replacement |
| G4 | **Event kinds with behaviour**: Focus time (declines meetings), Out of office, Working location, Task, Appointment schedule | Event type tabs | P2 | `type` only gives a label, icon and colour. No status or auto-decline meaning |
| G5 | **Working location per day** in the day header (Home, Office, Other) | Working location events | P2 | `businessHours` covers hours only. Useful for hybrid HRMS |
| G6 | **Guest availability and "find a time"**, a free or busy overlay | Guests tab | P3 | Not found |
| G7 | **Reminders and notifications** before start, saved with the event | Notification field | P2 | Not found in README, types or iCalendar export (`VALARM`) |
| G8 | **Video conference link** field with a Join button | Meet integration | P3 | Only a generic `url` and `location` |
| G9 | **RSVP controls** (Yes, No, Maybe) and a "show declined events" switch | Event popover | P2 | `attendees[].status` exists, but there is no RSVP UI |
| G10 | **Single-key shortcuts**: C create, D, W, M, Y views, T today, J and K previous and next, "/" search | Keyboard shortcuts | P3 | Arrow, PageUp, PageDown, Home and Alt keys exist. Letter shortcuts not found |
| G11 | **Quick add** from one line of text ("Lunch tomorrow at noon") | Create, then quick add | P3 | Not found |
| G12 | **Event search** with a results list | Search box | P2 | We built our own filter. `customButtons` can host one |
| G13 | **Per-event time zones** (start and end in different zones) | Event time zone link | P3 | One calendar time zone only |
| G14 | **Built-in holiday and birthday calendars** | Other calendars | P2 | Same as gaps B4 and E1 |
| G15 | **Settings panel** (density, hide weekends, show week numbers, show declined, default view) | Settings | P3 | The options exist (`hiddenDays`, `weekNumbers`) but nothing exposes them to the user |
| G16 | **Tasks alongside events** with a check-off | Tasks | P3 | Not found. We tracked "done" ourselves in the old calendar |
| G17 | **Event privacy**: a private event shows as "Busy" or greyed out to other people | Default visibility, private events | P2 | Not found. Needed for team leave calendars |
| G18 | **Busy or free flag** per event, which decides whether it blocks availability | Show me as Busy / Free | P3 | Not found |
| G19 | **Undo toast after a move, resize or delete** ("Event moved. Undo") | Bottom-left snackbar | P2 | Undo and redo are Pro only. The free tier has no toast. Compat `info.revert()` exists for FullCalendar-style callbacks |
| G20 | **Hover or quick-preview card** on an event with title, time, guests and actions | Hover and click popover | P2 | Only hover hooks (`onEventMouseEnter`). There is no built-in card. Same area as the read-only details issue |
| G21 | **Go to date** control (date picker in the toolbar) | Click the title or mini calendar | P2 | We built our own with `DatePicker`. Not found in the library toolbar |

### H. Event calendar gaps compared with FullCalendar (day, week, month, list)

Checked against the native options and the FullCalendar-compatible layer. Options FullCalendar has that I could not find in the README or types:

| # | Missing feature | FullCalendar option | Priority | Note |
| --- | --- | --- | --- | --- |
| H1 | **Hide the all-day row** and rename its label | `allDaySlot`, `allDayText` | P3 | Not found. Always shown in week and day views |
| H2 | **Month weeks**: show 4 or 5 weeks instead of always 6, and hide days of other months | `fixedWeekCount`, `showNonCurrentDates` | P3 | Month is a fixed 6-week grid |
| H3 | **Custom title and weekday header formats** | `titleFormat`, `dayHeaderFormat` | P3 | Only `templates.dayHeader` for full control |
| H4 | **Hour label interval** (label every 2 hours) | `slotLabelInterval` | P3 | `slotLabelFormat` only |
| H5 | **Nav links as an option**: week day headers already jump to the Day view, but there is no `navLinks` switch to turn it off, no date callback and no week-number link | `navLinks` | P2 | See the issues doc, #23. Also in F9 |
| H6 | **Allow move but not resize**, or the reverse, for all events or per event | `eventStartEditable`, `eventDurationEditable` | P2 | Only a single `editable` switch. For HRMS, punch blocks should never resize while a request could still move |
| H7 | **Overlap layout choice**: side by side, stacked, or limited columns | `slotEventOverlap`, `eventMaxStack` | P1 | Only side by side. Causes the narrow blocks in the issues doc, #8 |
| H8 | **Limit rows or events per day cell** by rows, not only by count | `dayMaxEventRows` | P3 | `maxEventsPerDay` (count) exists |
| H9 | **Custom "+N more" label** | `moreLinkContent` | P3 | `moreLinkClick` exists. The label is fixed |
| H10 | **Custom empty state** for the list, agenda and schedule views ("No events this week") | `noEventsContent` | P2 | Not found. The earlier local calendar had `agendaEmpty` and the package does not |
| H11 | **Class hooks for cells and headers** to style holidays, weekends or statuses per day | `dayCellClassNames`, `dayHeaderClassNames`, `slotLaneClassNames` | P1 | Only `eventClassNames`. Today you cannot tint a single day's cell without `display: "background"` events. Needed for HRMS status cells (gap A1) |
| H12 | **Visible range** such as "next 10 days", or a custom view anchored to a fixed date range | `visibleRange` | P3 | `dayCount` and custom `duration` views exist |
| H13 | **Expand rows** so a month fills its container height evenly | `expandRows` | P3 | Not found |
| H14 | **Week number calculation** (ISO, US, custom) | `weekNumberCalculation` | P3 | ISO only |
| H15 | **Compat layer ignores `eventConstraint` objects** and turns a `selectOverlap` function into `true` | `eventConstraint`, `selectOverlap(fn)` | P2 | Stated in the README. Needed for rules such as "no leave on a blackout day" |
| H16 | **Drag threshold**, so a click is not read as a tiny drag | `eventDragMinDistance` | P3 | Not found (touch has `longPressDelay`) |
| H17 | **Default durations** for all-day and timed events by option | `defaultAllDayEventDuration`, `defaultTimedEventDuration` | P3 | `defaultEventDuration` exists for sources |

### I. Requested features: details popup, dark mode, TantuUI look, user actions

#### I1. Default read-only event view popup (P1)
- **Today:** clicking an event opens the built-in edit form. If the calendar or event is not editable, nothing opens (issues doc, #7). The `eventDialog` that receives an `editable: false` flag is Pro only.
- **Wanted:** a built-in view popup, like Google Calendar's, that opens on a click for every event, editable or not.
  - **Content:** title, type, date and time (all-day and multi-day handled), repeat rule, location, description, guests with their status, calendar and colour, and a status badge (`cancelled`, `overdue`, or a custom one).
  - **Position:** next to the clicked event, inside the screen, and full-screen on phones, as the form does now.
  - **Keyboard and screen readers:** focus moves in, Escape closes it, and it returns focus to the event.
  - **Edit and Delete:** shown only when the event is editable. Edit switches the same popup to the form. A recurring event asks for the scope (this, following, all) as it does now.
  - **Option:** `eventView: true | false | { fields: {...} }`, with a render hook (`eventView: (ctx) => Node`) so apps can supply their own content.
- **Workaround today:** the `EventDetails` modal in `components/EventDetails.tsx`.

#### I2. Dark mode (P2)
- **Works today:** `data-theme="dark"` on `.tcal` or a parent, and `data-theme="auto"` to follow the OS (`README.md`). Checked: background, text, accent and event colours switch, and the grid lines, the weekday header and the all-day row stay readable.
- **Gaps found:**
  - **Theme overrides freeze it:** a custom `theme` with fixed colours stops the dark switch (issues doc, #12). A theme should be able to define light and dark values together, or only the keys that differ.
  - **Preset conflict:** `theme: "dark"` and the page's `data-theme` are two switches. The README should say which wins and whether they can disagree.
  - **Event palette contrast:** not measured. Check the ten event colours for contrast in dark mode, and the lighter "pending" style that apps add with `classNames`.
  - **Built-in popups:** the form and the "+N more" popover render in an overlay host. Confirm they pick up `data-theme` from the calendar, since they may sit outside `.tcal` (the README says the overlay host moves in full screen).
  - **App coordination:** an event such as `onThemeChange` or a `ui.setTheme("dark")` that matches the app's switch would help.

#### I3. Use `@tantuui/tokens` and `@tantuui/react` for the calendar's own UI (P1)
- **Tokens:** already used, with fallbacks (see the correction in issues doc #12). Missing is an `intent` option so the accent follows `intent="indigo"` like the buttons next to it.
- **Components:** the calendar's toolbar, form fields, chips, pills and modal are plain DOM with `tcal-*` classes. They look close to, but not the same as, `Button`, `Input`, `Dropdown`, `DatePicker`, `TimePicker`, `Modal` and `Pill` from `@tantuui/react`.
- **Wanted** (any of these):
  1. **Class mapping:** an option such as `classNames: { button: "tui-btn tui-btn--sm tui-btn--outline", input: "tui-input", chipActive: "..." }`, so the same CSS classes are reused.
  2. **Adapter package** (`@tantuui/calendar/react-ui`) that renders the toolbar and the form with real `@tantuui/react` components, with `@tantuui/react` as an optional peer dependency.
  3. **Free `eventDialog`** (today Pro) so apps can use their own `Modal`, `FormField` and pickers.
- **Why:** consistent sizing, focus rings, dark mode and accessibility without per-app CSS overrides (`timeframe.css` has about 30 lines doing this).

#### I4. User-supplied action buttons (P1)
- **Today:**
  - **Toolbar:** `customButtons` works in the free tier (text, click, or a `render` function).
  - **Event cards:** buttons inside custom cards can call `ctx.actions.open()`, `update(patch)` and `remove()`. `data-tcal-action` plus `onEventAction` is Pro.
  - **View or edit popup:** no way to add buttons.
  - **Event context menu:** none.
- **Wanted:** an `eventActions` option that lets the app add buttons to the view popup, the form footer and an optional hover card or context menu.
  ```ts
  eventActions: [
    { id: "approve", label: "Approve", icon: "check", intent: "success",
      visible: (event) => event.meta?.status === "pending",
      onClick: (event, { occurrence, close, update }) => approveLeave(event.id) },
    { id: "withdraw", label: "Withdraw", intent: "danger", visible: (e) => e.meta?.status === "pending",
      confirm: "Withdraw this leave?", onClick: (e) => withdraw(e.id) },
  ]
  ```
  - **Fields:** `label`, `icon`, `intent`, `variant`, `placement` (`popup`, `form`, `card`, `menu`), `visible(event)`, `disabled(event)`, `confirm` text, `onClick`, and `shortcut`.
  - **Built-in actions** (`edit`, `delete`, `duplicate`) can be hidden or reordered: `eventActions: { builtin: ["edit"] }`.
  - **Also:** buttons on the toolbar slot, in the all-day row and in the "+N more" popover.
- **HRMS uses:** Approve, Reject, Withdraw, Regularize, Request swap, Mark done, Join call.
- **Workaround today:** our own `EventDetails` modal with Edit, Delete and Withdraw buttons.

## Suggested order for the library

1. **P1 foundation:** per-day status cells (A1), legend and totals (A2, A3), layers and employee filters (B1, B2, G2), crowded-grid layout (B7), read-only details popup (E4, I1), user action buttons (I4), `intent` colours (I3), working hours in timeline week (F1), minimum event width (F8), overlap layout (H7), day-cell class hooks (H11).
2. **P1 HRMS objects:** a punch-session event type (D1), shift definitions and per-employee week-offs (D3, D4, F6), a leave form with balance (C1, C2), approval states (C4), employee-by-day month sheet (B5).
3. **P2 and P3:** the rest.

Items C1 to C5 and D5 could also live in a separate HR add-on package, so the core calendar stays small. That is a product decision, not a technical one.

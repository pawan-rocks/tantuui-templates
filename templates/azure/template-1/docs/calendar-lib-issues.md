# `@tantuui/calendar` issues found while building the Time frame page

Package version tested: `@tantuui/calendar@0.0.2`, with `@tantuui/react@0.0.11` for the related items.
App code: `src/features/tasks/calendar/` (task counts calendar). Items 1 to 21 were found while building the earlier Time frame page, which has been removed. A backup is in `~/Documents/Projects/task-dashboard-removed-backup.tgz`.

**How each item was confirmed**
- **Measured:** seen in headless Chrome against the running app.
- **Source:** read from the installed package (`.d.ts`, `dist/*.js`, `README.md`). Not run.
- **Not run:** could not be exercised, because the Pro key is rejected (see issue 1).

Severity: **High** blocks a feature, **Medium** needs a workaround, **Low** is cosmetic or a docs gap.

---

## Bugs and unexpected behaviour

### 1. Pro license key rejected: "License key signature does not match" (High)
- **Confirmed:** Source, plus a script call to the package's own `verifyLicense`.
- **Steps:** set `NEXT_PUBLIC_TANTUUI_LICENSE_KEY` to the issued key `TANTUUI-MXOTZT41` ("Unlimited Dev", plan pro, updates until 2099-12-31). Call `verifyLicense(key, "localhost")`.
- **Result:** `{ state: "invalid", message: "License key signature does not match" }` for `localhost` and `example.com`. The payload decodes correctly, so the key is well formed.
- **Cause:** `dist/pro/license.js` verifies the signature with ECDSA P-256 against the public key in `dist/pro/public-key.js`. The key was not signed by the private key matching that public key.
- **Fix:** reissue keys against the published public key, or publish the package build that matches the issuer.
- **Effect:** every Pro view (timeline, resource) shows a notice instead of a grid, and Pro options are ignored.
- **Not run:** the Pro timeline was never rendered. Issues 2 and 3 describe Pro timeline behaviour from the README only, so they are untested.

### 2. `slotMinTime` / `slotMaxTime` do not apply to Timeline Week, Month or Year (Medium)
- **Confirmed:** Source (README).
- **Expected:** a visible-hours range such as 09:00 to 18:00 limits every time-based view.
- **Actual:** it only shapes the Day views and the classic Week grid. Timeline Week, Month and Year always show whole days.
- **Also:** `businessHours` only shades the time. It does not trim it.
- **Need:** an option to limit the hours in timeline Week, or a per-view range.

### 3. `timelineDay` ignores `slotMinTime` / `slotMaxTime` unless `dayRange: false` (Medium)
- **Confirmed:** Source (README and `types.d.ts`).
- **Actual:** the Pro one-day views default to a 48-hour window (`dayRange`), which overrides the slot range. Setting `slotMinTime="09:00"` and `slotMaxTime="18:00"` alone has no effect.
- **Fix:** document this next to `slotMinTime`, or let an explicit slot range override the default `dayRange`.

### 4. `views` option does not control the toolbar buttons, so Year is missing (Medium)
- **Confirmed:** Measured.
- **Steps:** mount `<TuiCalendar views={["day","week","month","year","agenda"]} />`.
- **Actual:** the toolbar shows only Day, Week, Month, Schedule. The `year` button is absent. The default toolbar string is `"newEvent day,week,month,agenda"`, and `views` doesn't extend it.
- **Workaround:** `toolbar={{ right: "newEvent day,week,month,year,agenda" }}`.
- **Fix:** build the toolbar's view buttons from `views` by default.

### 5. "No type" chip in the event form cannot have an icon (Low)
- **Confirmed:** Measured and source (`dist/dom/modal.js`).
- **Actual:** the first chip in the Type row is built only from `noneLabel`. Chips from `eventTypes` get `icon` plus `label`, so the first chip is the only one without an icon.
- **Workaround:** put an emoji in the label (`noneLabel: "📅 Event"`).
- **Fix:** add `noneIcon`, or accept `{ label, icon }` for `noneLabel`.

### 6. Duplicate "Event" chip when `eventTypes` also has a type labelled "Event" (Low)
- **Confirmed:** Measured.
- **Steps:** define `eventTypes: { event: { label: "Event", … } }` and open the form.
- **Actual:** two chips read "Event". One is the built-in no-type chip and the other is the `event` type.
- **Fix:** skip the no-type chip when a type shares its label, or document the no-type chip clearly in the README.

### 7. Built-in form and click do nothing on read-only calendars, with no read-only details view (High)
- **Confirmed:** Measured, plus source (`TuiEventDialogInfo.editable`, README).
- **Actual:** with `editable={false}`, or `eventForm={false}`, clicking an event opens nothing. The README says `editable: false` means "no drag, resize or form".
- **Gap:** `TuiEventDialogInfo` has an `editable` flag and a comment "show read-only details", but that applies only to `eventDialog`, which is Pro. Free users have no read-only details view.
- **Workaround:** we built our own modal in `components/EventDetails.tsx` and call it from `onEventClick`.
- **Fix:** add a built-in read-only details popover that opens when the calendar or event is not editable.

### 8. Overlapping events become unreadably narrow in time grids (Medium)
- **Confirmed:** Measured.
- **Steps:** Week view on the Attendance tab with "All employees" (5 overlapping events per day).
- **Actual:** event blocks are 8 to 26 px wide at 1280 to 1920 px screens, and text is clipped.
- **Missing:** no minimum column width, no "+N more" in the time grid (month view has it), and no way to stack or scroll.
- **Need:** a `minEventWidth` option, a collapse into "+N", or a horizontal scroll option.

### 9. Event title text is wider than its block and extends past the viewport edge (Low)
- **Confirmed:** Measured.
- **Actual:** `.tcal-ev__title` spans are wider than their container (`scrollWidth` greater than `clientWidth`). They reach 9 to 45 px beyond the right viewport edge at 1280 and 1024 px, and are clipped by `overflow: hidden`.
- **Effect:** no page scroll appeared, so it is harmless here, but it may trigger scroll bars in other layouts.
- **Fix:** add `min-width: 0` and `text-overflow: ellipsis` on the title.

### 10. `@tantuui/calendar/react` does not export `TuiCalendarView` or `TuiOccurrence` (Low)
- **Confirmed:** Source and TypeScript error TS2724.
- **Actual:** `dist/react/index.d.ts` exports only `TuiCalendarEvent`, `TuiCalendarUI`, `TuiMountOptions`, `TuiEventTemplateContext` and `TuiResource`.
- **Workaround:** `import type { TuiCalendarView, TuiOccurrence } from "@tantuui/calendar"`.
- **Fix:** re-export all public types from every entry point.

### 11. Package published as `0.0.0-stage` without a Pro entry (Low)
- **Confirmed:** Source (`npm pack`).
- **Actual:** `@tantuui/calendar@0.0.0-stage` is on npm and has no `dist/pro/`, so it cannot verify keys. It looks like a stray pre-release.
- **Fix:** unpublish or deprecate it, so nobody installs it by accident.

---

## Styling and design-system fit

### 12. Calendar uses the primary token, not the TantuUI intent colours, and the page's own overrides block dark mode (Medium)
- **Confirmed:** Measured in Chrome, and source (`README.md` "Styling: with or without @tantuui/tokens").
- **Correction:** an earlier version of this item said the calendar ignores tokens and dark mode. That was wrong. With `@tantuui/tokens/css` loaded, the calendar reads `--tui-*` variables, and `data-theme="dark"` on `.tcal` or any parent switches it to dark. I checked both with the page's own theme override removed: background goes from white to `rgb(15, 23, 42)` and text from dark to `rgb(226, 232, 240)`.
- **What is actually wrong:**
  - **Colour mismatch:** the accent comes from `--tui-color-primary-default`, which is violet (`#7c3aed`) in this app. The app's buttons use the **indigo** intent, so the calendar looked different from the buttons beside it.
  - **No intent option:** `@tantuui/react` components take `intent="indigo"` and similar. The calendar has no matching option, so the only way to match the buttons is to override every colour in `theme`.
  - **Overrides block dark mode:** our `calendarTheme` (`data.ts`) sets fixed values such as `var(--tui-color-white)`. These override the dark theme, so the calendar stays white. The page's `tui-bg-white` panels also stay white. This part is our code, not the library.
- **Fix in the library:** add an `intent` option (`indigo`, `info`, `success`, and so on), and let `theme` override only the accent without freezing the rest.
- **Fix in the app:** drop the fixed `calendarTheme` colours except the accent, and use the app's dark-mode surface tokens on the panels.

### 13. Toolbar and form buttons do not match TantuUI `Button` (Medium)
- **Confirmed:** Source (`calendar.css`).
- **Actual:** `.tcal-btn` uses its own padding, border and hover, so size and spacing differ from `<Button size="sm">`.
- **Workaround:** `timeframe.css` overrides `.tcal-btn` height, padding, font and hover colours under `.tf-cal`.
- **Fix:** an option to reuse TantuUI `tui-btn` classes, or matching sizes by default.

### 14. Event type icons are plain strings (emoji), not Material Symbols or components (Low)
- **Confirmed:** Source (`TuiEventType.icon: string`).
- **Actual:** icons render as emoji (📅 👥 📞), which look different across operating systems and don't match the app's Material Symbols.
- **Fix:** accept a `ReactNode` or an icon template, as `eventContent` does.

---

## Features missing compared with what the app needed

### 15. No read-only "details" component and no event filtering in the toolbar (Medium)
- **Missing:** project filter, search box, and per-calendar visibility toggles. The toolbar has `customButtons` with `render`, so these can be built by hand.
- **Need:** a built-in filter bar, or a documented recipe.

### 16. No RSVP, per-occurrence delete, or "jump to date" control (Low)
- **Missing:** the old local calendar had these. The new library has guest status in `attendees` but no RSVP UI.
- **Need:** a documented decision on whether they belong in the library.

### 17. Custom event dialog, card actions, undo/redo and multi-select are Pro-only (Info)
- **Impact:** the free tier cannot replace the built-in form with a TantuUI `Modal`, so the form's inputs differ from the rest of the app.
- **Need:** at least `eventDialog` (or a form theming hook) in the free tier.

### 18. No attendance or punch widgets (Info)
- **Impact:** punch in/out, work-hours totals and an employee timeline of sessions were built by hand: `PunchBar`, `PunchHistory`, `punchEvents`.
- **Need:** if intended to be part of the library, an attendance preset. Otherwise ignore.

---

## Related: `@tantuui/react@0.0.11`

### 19. Ships without a `"use client"` directive (Medium)
- **Confirmed:** Source (the repo already re-exports it from `src/shared/ui.ts`, whose comment says so).
- **Effect:** Server Components in Next.js cannot import it directly.
- **Fix:** add `"use client"` to each component entry.

### 20. `Calendar` in `@tantuui/react` is only a date picker (Low)
- **Confirmed:** Source (`CalendarProps`: `value`, `rangeStart`, `onSelect`, and so on).
- **Effect:** the name suggests an event calendar. People will look for events, views and drag support, which live in `@tantuui/calendar`.
- **Fix:** rename it, for example to `MonthPicker`, or note the difference in the README.

### 21. Package CHANGELOG ends at 0.0.11, but 0.0.12 is published (Low)
- **Confirmed:** Source (`npm pack`).
- **Fix:** add a 0.0.12 entry.

---

## Found while building the task counts calendar (`src/features/tasks/calendar/`)

### 22. No week view without an hour grid (Medium)
- **Confirmed:** Measured.
- **Need:** a week of day columns that shows only the all-day row (for counts, deadlines, leave).
- **Actual:** `week` always renders the 24-hour grid. The only free option is `.tcal-tg__scroll { display: none }` in CSS, which depends on an internal class name. The Pro `resourceDayGridWeek` needs resources.
- **Fix:** add `timeGrid: false` or a `dayGridWeek` view.

### 23. Clicking a day header or number changes the view with no date callback (Medium)
- **Confirmed:** Measured.
- **Actual:** in week view, a day header is a link that switches to the Day view. `onViewChange("day")` fires, but `onDateChange` does not fire when the clicked day is the current date, and the header carries no date.
- **Effect:** an app with its own toolbar goes out of sync. We work around it by reading the date from the DOM position and remounting.
- **Fix:** add a `navLinks: false` option, or an `onDayClick(date)` callback that can cancel the jump.

### 24. `height` is read only at mount (Low)
- **Confirmed:** Measured.
- **Actual:** switching `height` from `"fill"` to `"auto"` has no effect until the component remounts. The README lists the live props, and `height` is not one of them.
- **Workaround:** `key` on the component.

### 25. Year view has no cell template, so it cannot show counts (Medium)
- **Confirmed:** Source (`templates.monthDay` exists, but nothing for `year`).
- **Actual:** year shows 12 mini months with dots. There is no way to show a number per month or per day.
- **Workaround:** we draw our own 12-month grid.
- **Fix:** add `templates.yearMonth` and `templates.yearDay`, or a `count` badge option.

### 26. Counts per period need a custom event per day (Low)
- **Confirmed:** Measured.
- **Actual:** to show "5 tasks" in each cell we create one synthetic all-day event per day. A built-in `badges` option (`{ date, count, onClick }`) would be simpler and would not take part in drag, overlap or recurrence logic.

### 27. A `monthDay` or `dayHeader` template replaces the number, including the "today" circle (Low)
- **Confirmed:** Measured.
- **Actual:** returning a template for the day number removes the library's own highlight on today. We draw it again with our own `.tc-today` class.
- **Fix:** keep the `is-today` styling on the number element the template returns, or pass a `numberOnly` option so a template can add content next to the number without replacing it.

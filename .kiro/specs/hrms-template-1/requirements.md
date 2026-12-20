# Atlas: HRMS UI Template (hrms/template-1) Requirements

Display name: **Atlas** (registry `name`). URL id stays `template-1`.
Module location: `templates/hrms/template-1` (served at `/hrms/template-1/`, downloadable from the master app).

**Scope:** Frontend UI template only
**UI stack:** React + TypeScript
**Component library:** `tantuui/react`
**Design tokens:** `@tantuui/tokens`
**Data source:** Local mock data from `data.ts`
**Backend/API:** Out of scope

> Packages in use: `@tantuui/react` (components), `@tantuui/tokens` (design tokens, Vite plugin) and `@tantuui/calendar-pro`. Mock data lives in `templates/hrms/template-1/src/data/data.ts`.

## 1. Design direction

Polished, modern HRMS SaaS workspace:
- Light theme, neutral surfaces, subtle borders, restrained blue/indigo accents.
- Fixed desktop sidebar, compact top header, flexible content canvas.
- Consistent page headers, filters, tables, cards, tabs, drawers and dialogs.
- Responsive employee self-service experience.
- Reusable page templates, not one-off page designs.

### Design system rules

1. Use `tantuui/react` components for buttons, inputs, selects, tables, tabs, dialogs, drawers, badges and other supported controls.
2. Use `@tantuui/tokens` for semantic colors, typography, spacing, radii, borders, shadows and breakpoints.
3. Inspect the installed package exports and token API before writing imports. Component names in this document are UI concepts, not guaranteed export names.
4. Do not hardcode repeated visual values in page components. If a semantic token is missing, define it centrally using the supported TantuUI token mechanism.
5. Keep all mock content in `data.ts`; do not scatter sample rows through page components.
6. Use local component state for interactions: search, filters, tabs, pagination, dialogs, drawers, form edits and mock status updates.
7. No API calls, database, backend, real authentication, payment or payroll calculations.

### Colour themes

- A colour theme is four TantuUI colour scales: **c1 primary** (main actions, active navigation, focus rings, links, first chart series), **c2 secondary** (secondary and in-table actions, table header, second series), **c3 tertiary** and **c4 accent** (KPI icons, avatars, calendar categories, remaining chart series).
- Themes are defined in `tools/gen-theme.mjs` (`THEMES`) and generated into `src/styles/theme.generated.css` and `src/app/themes.ts`. Run `node tools/gen-theme.mjs` after editing.
- c1 is written into TantuUI `brand-primary` and c2 into `brand-tertiary`, so TantuUI components follow the theme. Use `intent="primary"` for main actions and form controls, `intent="tertiary"` for outline/plain secondary actions. Do not use a fixed colour intent (indigo, rose...) for themed UI.
- In app CSS use the role variables (`--atlas-accent`, `--atlas-accent-2..4`, `--atlas-series-0..3`, `--atlas-c1..c4-<step>`), never a fixed colour scale.
- Semantic colours (success, warning, danger) are never themed, so statuses keep their meaning.
- Users pick light/dark/system and the colour theme in the header appearance menu or Settings > Appearance; the choice is stored in localStorage.

## 2. Global application shell

Desktop layout: header on top, grouped sidebar on the left, content canvas on the right.

### Header
- Product mark and workspace name.
- Workspace switcher (visual demo only).
- Global search input.
- Help, notifications and user profile menu.
- Notifications open a popover/drawer with mock notifications.

### Sidebar
- Grouped navigation with icon, label and active state.
- Expand/collapse groups where useful.
- Collapsed icon-only mode on desktop.
- Mobile navigation opens as a drawer.
- Active route stays visually clear.

Sidebar groups: Workspace (Overview); People (Employees, Departments, Organization); Time (Attendance, Shifts, Holidays); People operations (Leave, Payroll, Recruitment, Performance); Content (Documents, Calendar, Reports); Settings.

### Main content
- Breadcrumbs for nested routes.
- Page title and supporting description.
- One primary action per page where appropriate.
- Consistent page gutter and section spacing.

## 3. Navigation map

```text
HRMS
├── Overview
├── People
│   ├── Employees (directory, add, details)
│   ├── Departments
│   ├── Designations
│   └── Organization chart
├── Time
│   ├── Attendance
│   ├── Shifts
│   └── Holidays
├── Leave (overview, requests, balances, policies)
├── Payroll (overview, salary structures, payslips)
├── Recruitment (jobs, candidates, interviews)
├── Performance (goals, reviews)
├── Documents
├── Calendar
├── Reports
└── Settings (general, profile, appearance, notifications)
```

### Routes (relative to `/hrms/template-1`)

| Page | Route |
|---|---|
| Overview | `/dashboard` |
| Employee directory | `/employees` |
| Add employee | `/employees/new` |
| Employee details | `/employees/:employeeId` |
| Departments | `/departments` |
| Organization chart | `/organization` |
| Attendance | `/attendance` |
| Shifts | `/shifts` |
| Holidays | `/holidays` |
| Leave overview | `/leave` |
| Leave requests | `/leave/requests` |
| Leave balances | `/leave/balances` |
| Payroll | `/payroll` |
| Salary structures | `/payroll/structures` |
| Payslips | `/payroll/payslips` |
| Recruitment | `/recruitment` |
| Jobs | `/recruitment/jobs` |
| Candidates | `/recruitment/candidates` |
| Performance | `/performance` |
| Goals | `/performance/goals` |
| Reviews | `/performance/reviews` |
| Documents | `/documents` |
| Calendar | `/calendar` |
| Reports | `/reports` |
| Settings | `/settings` |

## 4. Page specifications

### 4.1 Dashboard `/dashboard`
Purpose: quick operational overview for HR/admin users.
Layout: page heading, date range and `Add employee` action; KPI cards (total employees, present today, on leave, open positions); attendance trend chart and leave distribution; recent activity list; pending approvals list with quick actions; upcoming birthdays / work anniversaries panel.
Interactions: date range updates mock chart data; KPI cards navigate to filtered pages; approval action updates local status and moves the item out of pending; activity links open the detail page.

### 4.2 Employees `/employees`
Purpose: browse and manage the employee directory.
Layout: title, description and `Add employee` button; search by name, employee ID, email or designation; filters (department, employment status, location); table (avatar/name, employee ID, role, department, location, status, join date, row menu); pagination and result count.
Interactions: search and filters work against `data.ts`; row click opens details; add employee opens a form page or drawer; row menu supports View, Edit, Deactivate (mock only); filters and page state are kept when returning from details.

### 4.3 Add employee `/employees/new`
Grouped form sections:
- Personal: first name, last name, work email, phone.
- Employment: employee ID, designation, department, joining date, employment type.
- Organization: manager, location, work arrangement.
- Optional profile image and notes.
- Footer actions: Cancel, Save draft, Add employee.

On save, append the record to local in-memory state and navigate to the detail page. Label as demo-only; refresh may reset data.

### 4.4 Employee details `/employees/:employeeId`
Header: avatar, name, job title, employee ID, status; actions Edit, More.
Tabs: Overview, Personal, Employment, Attendance, Leave, Documents.
Overview panels: contact details; department, manager and location; employment summary; recent activity.

### 4.5 Departments `/departments`
- List with name, department head, employee count, status.
- Search and status filter.
- Add/edit department dialog.
- Detail view can show members and reporting structure.

### 4.6 Organization `/organization`
- Org chart with leadership and department groupings.
- Search employee; expand/collapse branches.
- Selecting a person opens a compact employee preview panel.
- List fallback for narrow screens.

### 4.7 Attendance `/attendance`
- Date selector and Today shortcut.
- Summary cards: present, absent, late, on leave.
- Table: employee, first in, last out, total hours, status.
- Filters: department, status, location.
- Row opens an attendance detail drawer.
- Correction action is a visual demo only.

### 4.8 Shifts and holidays `/shifts`, `/holidays`
Shifts: list, time range, break duration, assigned employee count, create/edit dialog.
Holidays: month calendar and list view; name, date, location/region, type. Calendar supports previous/next month and Today.

### 4.9 Leave `/leave`
- Summary cards: pending requests, approved this month, people away today.
- Request table: employee, leave type, date range, days, submitted date, status.
- Request detail drawer: employee context, balance snapshot, reason, decision history.
- Approve/reject update local mock status.
- Tabs: Requests, Balances, Policies.

### 4.10 Payroll `/payroll`
UI-only demonstration, not a payroll calculator.
- Payroll period selector.
- Summary cards: employees in sample run, gross pay, deductions, net pay.
- Payroll run table: period, employees, total, status, actions.
- Salary structures page with cards/table.
- Payslips page: employee, period, net amount, download placeholder.
- Mask sensitive compensation fields where useful.

### 4.11 Recruitment `/recruitment`
Tabs: Jobs, Candidates, Interviews.
- Jobs: title, department, location, type, applicants, status.
- Candidates: pipeline board (Applied, Screening, Interview, Offer, Hired).
- Candidate detail drawer: profile, job, stage, notes, activity.
- Interviews: upcoming schedule list and calendar-style view.
- Drag/drop optional; provide menu actions to change stage.

### 4.12 Performance `/performance`
Tabs: Goals, Reviews.
- Goals: title, owner, due date, progress, status. Detail drawer with progress updates.
- Reviews: cycle, employee, reviewer, due date, status.
- Use progress indicators and status labels; avoid implying automated performance scoring.

### 4.13 Documents `/documents`
- Library with category filters and search.
- Table/list: name, employee, category, updated date, visibility, status.
- Upload dialog: file input placeholder, category, owner, expiry date.
- Preview opens a mock preview drawer; no real upload.

### 4.14 Calendar `/calendar`
- Month/week/list view switch; previous, next, Today.
- Event categories: company event, holiday, interview, birthday, leave.
- Event detail drawer.
- Add event dialog: title, category, date, time, description.
- Data comes from `data.ts`.

### 4.15 Reports `/reports`
- Report cards grouped by People, Attendance, Leave, Payroll.
- Each report opens a preview page with mock chart/table.
- Date range and department filters.
- Export can create a local CSV from mock data if implemented; do not imply a server export.

### 4.16 Settings `/settings`
Tabs or sub-navigation: General (workspace name, locale), Profile (current user), Appearance (light/dark toggle if supported by TantuUI tokens), Notifications (preference toggles). Preferences update local UI state only.

## 5. Core navigation flows

- **A. Employee management:** Dashboard → Employees → search/filter → select employee → details (Overview, Personal, Employment, Attendance, Leave, Documents) → Edit → Save → details.
- **B. Add employee:** Employees → Add employee → personal → employment → organization → review → save → details.
- **C. Attendance review:** Dashboard → Attendance → select date → filter department/status → select employee → detail drawer → review punches → close.
- **D. Leave approval:** Dashboard → Leave → Requests → open request → review dates/type/reason → approve or reject → local status updates.
- **E. Recruitment pipeline:** Recruitment → Candidates → select candidate → detail → change stage → view activity.
- **F. Calendar event:** Calendar → choose month/week/list → select date → open event detail → add event → save to local state.

## 6. Reusable page templates

| Template | Structure |
|---|---|
| Dashboard | Page header → KPI cards → charts → activity / tasks |
| List | Page header → search and filters → table → pagination |
| Detail | Breadcrumb → identity header → actions → tabs → detail panels |
| Form | Breadcrumb → title → grouped form → sticky footer |
| Calendar | Toolbar → view switch → calendar/list → event drawer |
| Board | Page header → filters → stage columns → cards |
| Reports | Page header → report cards → preview → filters |
| Settings | Settings navigation → preference panels → save feedback |

Shared components (wrappers around real TantuUI exports): `AppShell`, `AppSidebar`, `AppHeader`, `PageHeader`, `Breadcrumbs`, `StatCard`, `ChartPanel`, `FilterToolbar`, `SearchField`, `DataTable`, `StatusBadge`, `EmployeeAvatar`, `EmployeeSummary`, `FormSection`, `EmptyState`, `ErrorState`, `LoadingSkeleton`, `ConfirmDialog`, `DetailDrawer`, `CalendarToolbar`, `Pagination`.

## 7. `data.ts` contract

`data.ts` is the single source of sample UI content: current user and workspace; navigation groups; dashboard metrics and chart series; employees and departments; attendance records; leave requests and balances; payroll summaries and payslips; jobs, candidates, interviews; goals and reviews; documents, calendar events, notifications, activities; reports and settings defaults.

- Use TypeScript interfaces/unions for all data.
- Copy initial data into React state for interactive behavior; never mutate the exported constants.
- Data is illustrative, not real, and does not persist after refresh.

```ts
const [employees, setEmployees] = useState(initialEmployees);

function addEmployee(employee: Employee) {
  setEmployees(current => [employee, ...current]);
}
```

## 8. Folder structure (inside `templates/hrms/template-1/src`)

```text
src/
├── app/            App.tsx, routes.tsx, providers/
├── components/     layout/, common/, data-display/, forms/
├── features/       dashboard, employees, departments, attendance, leave,
│                   payroll, recruitment, performance, documents, calendar,
│                   reports, settings
├── data/           data.ts
├── styles/
└── types/
```

## 9. Responsive behavior

- Desktop: persistent sidebar, multi-column dashboards, full data tables.
- Tablet: collapsible sidebar, two-column cards, scrollable or condensed tables.
- Mobile: navigation drawer, single-column cards, stacked filters, card-based employee/request lists, full-width form controls.
- Never hide critical actions only in hover menus.
- Accessible labels, keyboard focus, sufficient contrast, status text in addition to color.

## 10. Implementation checklist

Foundation
- [ ] Inspect installed TantuUI React and token package APIs.
- [ ] Set up theme/token provider using supported APIs.
- [ ] Responsive AppShell, header and sidebar.
- [ ] Route handling and active navigation.
- [ ] Load mock data from `data.ts`.

Screens
- [ ] Dashboard
- [ ] Employees list, add and details
- [ ] Departments and organization
- [ ] Attendance, shifts and holidays
- [ ] Leave requests, balances and policies
- [ ] Payroll overview, structures and payslips
- [ ] Recruitment jobs, candidates and interviews
- [ ] Performance goals and reviews
- [ ] Documents
- [ ] Calendar
- [ ] Reports
- [ ] Settings

Finish
- [ ] Search, filters, tabs, drawers and dialogs work locally.
- [ ] Empty, loading, error and no-results states present.
- [ ] Responsive behavior checked.
- [ ] No backend/API dependencies.
- [ ] All sample content comes from `data.ts`.
- [ ] README explains how to run the template.

## 11. Implementation instructions

1. Preserve the existing build tool (Vite) and routing (React Router, `basename` from `import.meta.env.BASE_URL`).
2. Inspect the installed `@tantuui/react` and `@tantuui/tokens` packages and their real exports before coding.
3. Create a short `TANTUUI_COMPONENT_MAPPING.md` mapping the UI concepts here to real package exports.
4. Implement design tokens/theme and the responsive application shell first.
5. Implement navigation and routes using the paths above.
6. Use the supplied `data.ts` as the only initial source of mock data.
7. Build each page with reusable TantuUI components and the page templates above.
8. Add local interactions for search, filters, tabs, pagination, dialogs, drawers, mock forms and status changes.
9. No backend services, API clients, database models, authentication services or microservice architecture.
10. Do not invent TantuUI imports, props or token names. If a component is missing, document the gap and compose from supported primitives.
11. Verify desktop, tablet and mobile layouts.
12. Keep the UI polished and consistent with the visual wireframe PDF.
13. The template must stay self-contained: everything it needs lives in its own folder and `package.json`, so the zip download runs on its own.

**Definition of done:** the app runs locally, all listed routes render, navigation works, sample data appears, key interactions work with local state, no backend is required, and the downloaded zip installs and runs by itself.

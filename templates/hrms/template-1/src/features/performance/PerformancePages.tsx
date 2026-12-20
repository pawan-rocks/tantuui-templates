import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Button, FormField, Input, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { RouteTabs } from "../../components/common/Tabs";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { EmployeeAvatar, EmployeeSummary, PersonLink } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer } from "../../components/common/Overlays";
import { KeyValues, ProgressBar } from "../../components/common/Forms";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { useDemoData } from "../../app/providers/DemoData";
import { formatDate } from "../../lib/format";
import type { Goal, GoalStatus, Review } from "../../types";

export function PerformanceLayout() {
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Performance" description="Goals and review cycles. Status labels are set by people, not calculated." />
      <RouteTabs label="Performance sections" items={[{ to: "/performance/goals", label: "Goals" }, { to: "/performance/reviews", label: "Reviews" }]} />
      <Outlet />
    </div>
  );
}

export const PerformanceIndex = () => <Navigate to="/performance/goals" replace />;

const tone = (s: GoalStatus) => (s === "Completed" ? "success" : s === "At risk" ? "warning" : undefined);

type GoalRow = Goal & { owner: string };

export function GoalsPage() {
  const { goals, nameOf, getEmployee, updateGoal } = useDemoData();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState("");

  const rows: GoalRow[] = goals
    .filter((g) => !status || g.status === status)
    .filter((g) => !q.trim() || g.title.toLowerCase().includes(q.trim().toLowerCase()))
    .map((g) => ({ ...g, owner: nameOf(g.ownerId) }));
  const selected = goals.find((g) => g.id === selectedId) ?? null;
  const owner = selected ? getEmployee(selected.ownerId) : undefined;

  const open = (g: Goal) => { setSelectedId(g.id); setProgress(g.progress); setNote(""); };

  const cols: DataColumn<GoalRow>[] = [
    { key: "title", title: "Goal", dataIndex: "title", sorter: true },
    { key: "owner", title: "Owner", dataIndex: "owner", sorter: true },
    { key: "dueDate", title: "Due", dataIndex: "dueDate", sorter: true, render: (v: string) => formatDate(v) },
    { key: "progress", title: "Progress", dataIndex: "progress", sorter: true, minWidth: "var(--tui-spacing-40)", render: (v: number, r) => (<div className="balance-bar"><span>{v}%</span><ProgressBar value={v} tone={tone(r.status)} /></div>) },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  ];

  return (
    <section className="card">
      <FilterToolbar>
        <SearchField value={q} onChange={setQ} placeholder="Search goals" />
        <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={["Not started", "On track", "At risk", "Completed"].map((s) => ({ value: s, label: s }))} />
      </FilterToolbar>
      <DataTable<GoalRow> columns={cols} rows={rows} rowKey="id" noun="goals" onRowClick={open} emptyTitle="No goals found" />

      <DetailDrawer
        isOpen={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected?.title ?? ""}
        subtitle={selected?.description}
        footer={selected && <Button intent="primary" onClick={() => { updateGoal(selected.id, progress, note.trim()); setNote(""); }}>Save update</Button>}
      >
        {selected && (
          <>
            <EmployeeSummary employee={owner ?? { firstName: selected.ownerId, lastName: "", designation: "" }} sub={`Owner · due ${formatDate(selected.dueDate)}`} />
            <KeyValues items={[{ label: "Status", value: <StatusBadge status={selected.status} /> }, { label: "Current progress", value: `${selected.progress}%` }]} />
            <ProgressBar value={selected.progress} tone={tone(selected.status)} />
            <div className="tui-flex tui-flex-col tui-gap-2">
              <div className="drawer-section__title">Add a progress update</div>
              <div className="tui-flex tui-flex-col tui-gap-4">
                <FormField label={`Progress: ${progress}%`} htmlFor="goal-progress">
                  <Input intent="primary" id="goal-progress" type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
                </FormField>
                <FormField label="Note" htmlFor="goal-note">
                  <Input intent="primary" id="goal-note" value={note} placeholder="What changed?" onChange={(e) => setNote(e.target.value)} />
                </FormField>
              </div>
            </div>
            <div className="tui-flex tui-flex-col tui-gap-2">
              <div className="drawer-section__title">History</div>
              {selected.updates.length === 0 ? <Text as="p" size="sm" color="secondary">No updates yet.</Text> : (
                <div className="timeline">
                  {[...selected.updates].reverse().map((u, i) => (<div key={i} className="timeline__item"><span>{u.note} ({u.progress}%)</span><Text as="span" size="xs" color="secondary">{formatDate(u.at)}</Text></div>))}
                </div>
              )}
            </div>
          </>
        )}
      </DetailDrawer>
    </section>
  );
}

type ReviewRow = Review & { employeeName: string; reviewerName: string };

export function ReviewsPage() {
  const { reviews, nameOf, getEmployee } = useDemoData();
  const [cycle, setCycle] = useState("");
  const [status, setStatus] = useState("");
  const rows: ReviewRow[] = reviews
    .filter((r) => !cycle || r.cycle === cycle)
    .filter((r) => !status || r.status === status)
    .map((r) => ({ ...r, employeeName: nameOf(r.employeeId), reviewerName: nameOf(r.reviewerId) }));
  const cols: DataColumn<ReviewRow>[] = [
    { key: "cycle", title: "Cycle", dataIndex: "cycle", sorter: true },
    { key: "employee", title: "Employee", dataIndex: "employeeName", sorter: true, prefix: (r) => <EmployeeAvatar name={r.employeeName} />, subtitle: (r) => getEmployee(r.employeeId)?.designation,
      render: (v: string, r) => <PersonLink to={`/employees/${r.employeeId}`}>{v}</PersonLink> },
    { key: "reviewer", title: "Reviewer", dataIndex: "reviewerName", sorter: true },
    { key: "dueDate", title: "Due", dataIndex: "dueDate", sorter: true, render: (v: string) => formatDate(v) },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  ];
  return (
    <section className="card">
      <FilterToolbar>
        <FilterSelect label="Cycle" allLabel="All cycles" value={cycle} onChange={setCycle} options={[...new Set(reviews.map((r) => r.cycle))].map((c) => ({ value: c, label: c }))} />
        <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={["Not started", "In progress", "Submitted", "Completed"].map((s) => ({ value: s, label: s }))} />
      </FilterToolbar>
      <DataTable<ReviewRow> columns={cols} rows={rows} rowKey="id" noun="reviews" emptyTitle="No reviews found" />
    </section>
  );
}

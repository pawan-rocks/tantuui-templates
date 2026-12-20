import { useMemo, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { RouteTabs } from "../../components/common/Tabs";
import { StatCard } from "../../components/common/StatCard";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { EmployeeAvatar, EmployeeSummary, PersonLink } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer } from "../../components/common/Overlays";
import { KeyValues, ProgressBar } from "../../components/common/Forms";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { leaveBalances, leavePolicies, leaveTypes, TODAY } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { useMediaQuery, useMockLoading } from "../../lib/hooks";
import { formatDate, formatDateRange, fullName } from "../../lib/format";
import type { Employee, LeaveRequest } from "../../types";

export function LeaveLayout() {
  const navigate = useNavigate();
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title="Leave"
        description="Requests, balances and policies."
        actions={<Button variant="outline" intent="tertiary" onClick={() => navigate("/leave/requests")}>Review requests</Button>}
      />
      <RouteTabs
        label="Leave sections"
        items={[
          { to: "/leave", label: "Overview" },
          { to: "/leave/requests", label: "Requests" },
          { to: "/leave/balances", label: "Balances" },
          { to: "/leave/policies", label: "Policies" },
        ]}
      />
      <Outlet />
    </div>
  );
}

type Row = LeaveRequest & { employee: Employee; name: string };

function useLeaveRows(): Row[] {
  const { leaveRequests, getEmployee } = useDemoData();
  return useMemo(
    () =>
      leaveRequests.flatMap((r) => {
        const employee = getEmployee(r.employeeId);
        return employee ? [{ ...r, employee, name: fullName(employee) }] : [];
      }).sort((a, b) => b.submittedOn.localeCompare(a.submittedOn)),
    [leaveRequests, getEmployee],
  );
}

function RequestDrawer({ row, onClose }: { row: Row | null; onClose: () => void }) {
  const { decideLeave, leaveRequests } = useDemoData();
  // Read the live record so the drawer reflects a decision made inside it.
  const live = row ? leaveRequests.find((r) => r.id === row.id) ?? row : null;
  const balance = row ? leaveBalances.find((b) => b.employeeId === row.employeeId) : undefined;
  const key = live ? ({ Annual: "annual", Sick: "sick", Casual: "casual" } as const)[live.type as "Annual"] : undefined;
  const snap = balance && key ? balance[key] : undefined;
  return (
    <DetailDrawer
      isOpen={!!row}
      onClose={onClose}
      title={row ? `${row.type} leave` : ""}
      subtitle={row ? row.name : undefined}
      footer={
        live?.status === "Pending" ? (
          <>
            <Button variant="outline" intent="danger" onClick={() => decideLeave(live.id, "Rejected")}>Reject</Button>
            <Button intent="success" onClick={() => decideLeave(live.id, "Approved")}>Approve</Button>
          </>
        ) : undefined
      }
    >
      {row && live && (
        <>
          <EmployeeSummary employee={row.employee} to={`/employees/${row.employee.id}`} />
          <KeyValues items={[
            { label: "Status", value: <StatusBadge status={live.status} /> },
            { label: "Dates", value: formatDateRange(live.from, live.to) },
            { label: "Days", value: live.days },
            { label: "Submitted", value: formatDate(live.submittedOn) },
            { label: "Reason", value: live.reason },
          ]} />
          {snap && (
            <div className="tui-flex tui-flex-col tui-gap-2">
              <div className="drawer-section__title">Balance snapshot ({live.type})</div>
              <Text as="p" size="sm">{snap.total - snap.used} of {snap.total} days left</Text>
              <ProgressBar value={(snap.used / snap.total) * 100} />
            </div>
          )}
          <div className="tui-flex tui-flex-col tui-gap-2">
            <div className="drawer-section__title">Decision history</div>
            <div className="timeline">
              {live.history.map((h, i) => (
                <div key={i} className="timeline__item"><span>{h.action}</span><Text as="span" size="xs" color="secondary">{h.by} · {formatDate(h.at)}</Text></div>
              ))}
            </div>
          </div>
        </>
      )}
    </DetailDrawer>
  );
}

const columns = (open: (r: Row) => void): DataColumn<Row>[] => [
  { key: "name", title: "Employee", dataIndex: "name", sorter: true, prefix: (r) => <EmployeeAvatar name={r.name} />, subtitle: (r) => r.employee.designation },
  { key: "type", title: "Type", dataIndex: "type", sorter: true },
  { key: "dates", title: "Dates", dataIndex: "from", sorter: true, render: (_, r) => formatDateRange(r.from, r.to) },
  { key: "days", title: "Days", dataIndex: "days", sorter: true },
  { key: "submittedOn", title: "Submitted", dataIndex: "submittedOn", sorter: true, render: (v: string) => formatDate(v) },
  { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  { key: "a", title: "", align: "right", render: (_, r) => <Button size="sm" variant="plain" intent="tertiary" onClick={(e) => { e.stopPropagation(); open(r); }}>Review</Button> },
];

export function LeaveOverviewPage() {
  const rows = useLeaveRows();
  const loading = useMockLoading(350);
  const [selected, setSelected] = useState<string | null>(null);
  const pending = rows.filter((r) => r.status === "Pending");
  const approvedThisMonth = rows.filter((r) => r.status === "Approved" && r.from.slice(0, 7) === TODAY.slice(0, 7)).length;
  const awayToday = rows.filter((r) => r.status === "Approved" && r.from <= TODAY && r.to >= TODAY).length;

  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-3">
        <StatCard label="Pending requests" value={pending.length} icon="clock" tone="warning" to="/leave/requests" />
        <StatCard label="Approved this month" value={approvedThisMonth} icon="check" tone="success" />
        <StatCard label="People away today" value={awayToday} icon="leave" tone="info" />
      </div>
      <section className="card">
        <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">Waiting for a decision</Text><Link to="/leave/requests" className="link-btn">View all</Link></div>
        <DataTable<Row> columns={columns((r) => setSelected(r.id))} rows={pending} rowKey="id" loading={loading} noun="requests" onRowClick={(r) => setSelected(r.id)} emptyTitle="No pending requests" emptyDescription="New requests will show up here." />
      </section>
      <RequestDrawer row={rows.find((r) => r.id === selected) ?? null} onClose={() => setSelected(null)} />
    </div>
  );
}

export function LeaveRequestsPage() {
  const rows = useLeaveRows();
  const loading = useMockLoading(350);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = rows
    .filter((r) => !status || r.status === status)
    .filter((r) => !type || r.type === type)
    .filter((r) => !q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <section className="card">
      <FilterToolbar>
        <SearchField value={q} onChange={setQ} placeholder="Search employee" />
        <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={["Pending", "Approved", "Rejected"].map((s) => ({ value: s, label: s }))} />
        <FilterSelect label="Leave type" allLabel="All types" value={type} onChange={setType} options={leaveTypes.map((t) => ({ value: t, label: t }))} />
      </FilterToolbar>
      <DataTable<Row>
        columns={columns((r) => setSelected(r.id))}
        rows={filtered}
        rowKey="id"
        loading={loading}
        noun="requests"
        onRowClick={(r) => setSelected(r.id)}
        emptyTitle="No leave requests"
        mobileCard={isMobile ? (r) => (
          <button type="button" className="mobile-card" onClick={() => setSelected(r.id)}>
            <EmployeeSummary employee={r.employee} sub={`${r.type} · ${r.days} day(s)`} />
            <div className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap tui-justify-between"><Text as="span" size="sm" color="secondary">{formatDateRange(r.from, r.to)}</Text><StatusBadge status={r.status} /></div>
          </button>
        ) : undefined}
      />
      <RequestDrawer row={rows.find((r) => r.id === selected) ?? null} onClose={() => setSelected(null)} />
    </section>
  );
}

type BalanceRow = { employeeId: string; name: string; employee: Employee; annual: number; sick: number; casual: number };

export function LeaveBalancesPage() {
  const { getEmployee } = useDemoData();
  const [q, setQ] = useState("");
  const rows: BalanceRow[] = leaveBalances.flatMap((b) => {
    const employee = getEmployee(b.employeeId);
    if (!employee) return [];
    return [{ employeeId: b.employeeId, name: fullName(employee), employee, annual: b.annual.total - b.annual.used, sick: b.sick.total - b.sick.used, casual: b.casual.total - b.casual.used }];
  }).filter((r) => !q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase()));

  const cols: DataColumn<BalanceRow>[] = [
    { key: "name", title: "Employee", dataIndex: "name", sorter: true, prefix: (r) => <EmployeeAvatar name={r.name} />, subtitle: (r) => r.employee.designation,
      render: (v: string, r) => <PersonLink to={`/employees/${r.employeeId}`}>{v}</PersonLink> },
    { key: "annual", title: "Annual (of 24)", dataIndex: "annual", sorter: true, render: (v: number) => <div className="balance-bar"><span>{v} days left</span><ProgressBar value={(v / 24) * 100} /></div> },
    { key: "sick", title: "Sick (of 10)", dataIndex: "sick", sorter: true, render: (v: number) => <div className="balance-bar"><span>{v} days left</span><ProgressBar value={(v / 10) * 100} /></div> },
    { key: "casual", title: "Casual (of 6)", dataIndex: "casual", sorter: true, render: (v: number) => <div className="balance-bar"><span>{v} days left</span><ProgressBar value={(v / 6) * 100} /></div> },
  ];
  return (
    <section className="card">
      <FilterToolbar><SearchField value={q} onChange={setQ} placeholder="Search employee" /></FilterToolbar>
      <DataTable<BalanceRow> columns={cols} rows={rows} rowKey="employeeId" noun="employees" />
    </section>
  );
}

export function LeavePoliciesPage() {
  return (
    <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2">
      {leavePolicies.map((p) => (
        <section key={p.id} className="card">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">{p.name}</Text><Text as="span" size="sm" color="secondary">{p.daysPerYear} days / year</Text></div>
          <div className="tui-p-5 tui-flex tui-flex-col">
            <Text as="p" size="sm">{p.description}</Text>
            <KeyValues items={[{ label: "Carry forward", value: p.carryForward }, { label: "Applies to", value: p.appliesTo }]} />
          </div>
        </section>
      ))}
    </div>
  );
}

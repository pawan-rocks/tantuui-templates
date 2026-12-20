import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, Popover, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { Tabs } from "../../components/common/Tabs";
import { EmployeeAvatar } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { KeyValues, ProgressBar } from "../../components/common/Forms";
import { ErrorState, EmptyState } from "../../components/common/States";
import { ConfirmDialog } from "../../components/common/Overlays";
import { Icon } from "../../components/common/Icon";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { attendanceByDate, leaveBalances } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { tenureLabel } from "../../lib/derived";
import { formatDate, formatDateRange, fullName } from "../../lib/format";
import type { AttendanceRecord, LeaveRequest } from "../../types";
import { employeesListPath } from "./listState";

type Tab = "overview" | "personal" | "employment" | "attendance" | "leave" | "documents";
const TABS: { value: Tab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "personal", label: "Personal" },
  { value: "employment", label: "Employment" },
  { value: "attendance", label: "Attendance" },
  { value: "leave", label: "Leave" },
  { value: "documents", label: "Documents" },
];

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card">
      <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">{title}</Text></div>
      <div className="tui-p-5">{children}</div>
    </section>
  );
}

export function EmployeeDetailPage() {
  const { employeeId = "" } = useParams();
  const navigate = useNavigate();
  const { getEmployee, getDepartment, nameOf, leaveRequests, documents, setEmployeeStatus } = useDemoData();
  const [tab, setTab] = useState<Tab>("overview");
  const moreRef = useRef<HTMLButtonElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const emp = getEmployee(employeeId);
  const attendance = useMemo(
    () =>
      Object.values(attendanceByDate)
        .flat()
        .filter((r) => r.employeeId === employeeId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [employeeId],
  );

  if (!emp) {
    return (
      <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
        <ErrorState
          title="Employee not found"
          description={`No employee matches "${employeeId}".`}
          action={<Link to={employeesListPath()}><Button variant="outline" intent="default">Back to employees</Button></Link>}
        />
      </div>
    );
  }

  const name = fullName(emp);
  const dept = getDepartment(emp.departmentId);
  const manager = emp.managerId ? getEmployee(emp.managerId) : undefined;
  const balance = leaveBalances.find((b) => b.employeeId === emp.id);
  const myLeave = leaveRequests.filter((r) => r.employeeId === emp.id);
  const myDocs = documents.filter((d) => d.employeeId === emp.id);

  const activity = [
    ...myLeave.map((r) => ({ at: r.submittedOn, text: `${r.type} leave request (${r.status})` })),
    ...myDocs.map((d) => ({ at: d.updatedOn, text: `Document updated: ${d.name}` })),
    { at: emp.joinDate, text: "Joined the company" },
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);

  const attendanceColumns: DataColumn<AttendanceRecord>[] = [
    { key: "date", title: "Date", dataIndex: "date", render: (v: string) => formatDate(v) },
    { key: "in", title: "First in", render: (_, r) => r.firstIn ?? "-" },
    { key: "out", title: "Last out", render: (_, r) => r.lastOut ?? "-" },
    { key: "hours", title: "Hours", dataIndex: "hours" },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  ];
  const leaveColumns: DataColumn<LeaveRequest>[] = [
    { key: "type", title: "Type", dataIndex: "type" },
    { key: "dates", title: "Dates", render: (_, r) => formatDateRange(r.from, r.to) },
    { key: "days", title: "Days", dataIndex: "days" },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title={name} breadcrumbs={[{ label: "Employees", to: employeesListPath() }, { label: name }]} />

      <section className="card">
        <div className="detail-header">
          <div className="detail-header__id">
            <EmployeeAvatar name={name} size="xl" />
            <div className="tui-flex tui-flex-col">
              <Text as="h2" size="xl" weight="bold">{name}</Text>
              <Text as="span" color="secondary">{emp.designation} · {dept?.name}</Text>
              <div className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap">
                <Text as="span" size="sm" color="secondary">{emp.id}</Text>
                <StatusBadge status={emp.status} />
              </div>
            </div>
          </div>
          <div className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap">
            <Button variant="outline" intent="default" leadingIcon={<Icon name="edit" size={16} />} onClick={() => navigate(`/employees/${emp.id}/edit`)}>Edit</Button>
            <Button ref={moreRef} variant="outline" intent="default" iconOnly aria-label="More actions" onClick={() => setMoreOpen(!moreOpen)}><Icon name="more" size={18} /></Button>
            <Popover triggerRef={moreRef} isOpen={moreOpen} onClose={() => setMoreOpen(false)} placement="bottom-end">
              <div className="menu-panel" role="menu">
                <Link role="menuitem" className="menu-item" to={`/attendance`}>View attendance</Link>
                {emp.status === "Inactive" ? (
                  <button type="button" role="menuitem" className="menu-item" onClick={() => { setMoreOpen(false); setEmployeeStatus(emp.id, "Active"); }}>Reactivate</button>
                ) : (
                  <button type="button" role="menuitem" className="menu-item menu-item--danger" onClick={() => { setMoreOpen(false); setConfirm(true); }}>Deactivate</button>
                )}
              </div>
            </Popover>
          </div>
        </div>
        <Tabs label="Employee sections" items={TABS} value={tab} onChange={setTab} />
      </section>

      {tab === "overview" && (
        <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2">
          <Panel title="Contact">
            <KeyValues items={[
              { label: "Email", value: <a href={`mailto:${emp.email}`}>{emp.email}</a> },
              { label: "Phone", value: emp.phone },
              { label: "Location", value: emp.location },
            ]} />
          </Panel>
          <Panel title="Organization">
            <KeyValues items={[
              { label: "Department", value: dept?.name ?? "-" },
              { label: "Manager", value: manager ? <Link to={`/employees/${manager.id}`}>{fullName(manager)}</Link> : "None" },
              { label: "Work arrangement", value: emp.workArrangement },
            ]} />
          </Panel>
          <Panel title="Employment summary">
            <KeyValues items={[
              { label: "Joined", value: formatDate(emp.joinDate) },
              { label: "Tenure", value: tenureLabel(emp.joinDate) },
              { label: "Type", value: emp.employmentType },
            ]} />
          </Panel>
          <Panel title="Recent activity">
            <div className="timeline">
              {activity.map((a, i) => (
                <div key={i} className="timeline__item">
                  <span>{a.text}</span>
                  <Text as="span" size="xs" color="secondary">{formatDate(a.at)}</Text>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === "personal" && (
        <Panel title="Personal details">
          <KeyValues items={[
            { label: "Full name", value: name },
            { label: "Date of birth", value: formatDate(emp.dateOfBirth) },
            { label: "Work email", value: emp.email },
            { label: "Phone", value: emp.phone },
            { label: "Notes", value: emp.notes || "No notes" },
          ]} />
        </Panel>
      )}

      {tab === "employment" && (
        <Panel title="Employment details">
          <KeyValues items={[
            { label: "Employee ID", value: emp.id },
            { label: "Designation", value: emp.designation },
            { label: "Department", value: dept?.name ?? "-" },
            { label: "Employment type", value: emp.employmentType },
            { label: "Joining date", value: formatDate(emp.joinDate) },
            { label: "Reports to", value: manager ? fullName(manager) : "None" },
            { label: "Status", value: <StatusBadge status={emp.status} /> },
          ]} />
        </Panel>
      )}

      {tab === "attendance" && (
        <section className="card">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">Last 10 days</Text></div>
          <DataTable<AttendanceRecord> columns={attendanceColumns} rows={attendance} rowKey="date" pageSize={10} noun="days" emptyTitle="No attendance records" />
        </section>
      )}

      {tab === "leave" && (
        <div className="tui-flex tui-flex-col tui-gap-4">
          {balance && (
            <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-3">
              {(["annual", "sick", "casual"] as const).map((k) => {
                const b = balance[k];
                return (
                  <Panel key={k} title={`${k[0].toUpperCase()}${k.slice(1)} leave`}>
                    <div className="tui-flex tui-flex-col tui-gap-4">
                      <Text as="span" size="2xl" weight="bold">{b.total - b.used} <Text as="span" size="sm" color="secondary">of {b.total} days left</Text></Text>
                      <ProgressBar value={(b.used / b.total) * 100} />
                    </div>
                  </Panel>
                );
              })}
            </div>
          )}
          <section className="card">
            <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">Requests</Text></div>
            <DataTable<LeaveRequest> columns={leaveColumns} rows={myLeave} rowKey="id" noun="requests" emptyTitle="No leave requests" />
          </section>
        </div>
      )}

      {tab === "documents" && (
        <section className="card">
          {myDocs.length === 0 ? (
            <EmptyState title="No documents" description="Documents linked to this employee appear here." icon="documents" />
          ) : (
            <div className="list">
              {myDocs.map((d) => (
                <div key={d.id} className="list__item">
                  <Icon name="documents" />
                  <div className="list__main">
                    <Text as="span" size="sm" weight="medium">{d.name}</Text>
                    <Text as="span" size="xs" color="secondary">{d.category} · updated {formatDate(d.updatedOn)}</Text>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        isOpen={confirm}
        title="Deactivate employee?"
        message={`${name} will be marked inactive (demo only). ${manager ? `Their manager is ${nameOf(manager.id)}.` : ""}`}
        confirmLabel="Deactivate"
        intent="danger"
        onCancel={() => setConfirm(false)}
        onConfirm={() => { setEmployeeStatus(emp.id, "Inactive"); setConfirm(false); }}
      />
    </div>
  );
}

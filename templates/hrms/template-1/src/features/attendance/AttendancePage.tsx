import { useMemo, useState } from "react";
import { Button, DatePicker, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { StatCard } from "../../components/common/StatCard";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { EmployeeAvatar, EmployeeSummary } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer } from "../../components/common/Overlays";
import { KeyValues } from "../../components/common/Forms";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { attendanceByDate, locations, TODAY } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { useMediaQuery, useMockLoading } from "../../lib/hooks";
import { addDays, formatDate, fullName, parseISO, toISO } from "../../lib/format";
import type { AttendanceRecord, Employee } from "../../types";

type Row = AttendanceRecord & { name: string; employee: Employee; department: string; location: string };

const STATUSES = ["Present", "Late", "Absent", "On leave"];
const MIN_DATE = addDays(TODAY, -9);

export function AttendancePage() {
  const { employees, departments, getDepartment } = useDemoData();
  const loading = useMockLoading(350);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [date, setDate] = useState(TODAY);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [status, setStatus] = useState("");
  const [loc, setLoc] = useState("");
  const [selected, setSelected] = useState<Row | null>(null);
  const [correction, setCorrection] = useState(false);

  const records = attendanceByDate[date] ?? [];
  const byEmp = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);

  const all: Row[] = useMemo(
    () =>
      records.flatMap((r) => {
        const employee = byEmp.get(r.employeeId);
        return employee ? [{ ...r, employee, name: fullName(employee), department: getDepartment(employee.departmentId)?.name ?? "-", location: employee.location }] : [];
      }),
    [records, byEmp, getDepartment],
  );

  const rows = all
    .filter((r) => !dept || r.employee.departmentId === dept)
    .filter((r) => !status || r.status === status)
    .filter((r) => !loc || r.location === loc)
    .filter((r) => !q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase()));

  const count = (s: string) => all.filter((r) => r.status === s).length;

  const columns: DataColumn<Row>[] = [
    { key: "name", title: "Employee", dataIndex: "name", sorter: true, prefix: (r) => <EmployeeAvatar name={r.name} />, subtitle: (r) => r.department },
    { key: "firstIn", title: "First in", render: (_, r) => r.firstIn ?? "-" },
    { key: "lastOut", title: "Last out", render: (_, r) => r.lastOut ?? "-" },
    { key: "hours", title: "Total hours", dataIndex: "hours", sorter: true, render: (v: number) => (v ? `${v} h` : "-") },
    { key: "location", title: "Location", dataIndex: "location" },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title="Attendance"
        description="Daily check-in and check-out records."
        actions={
          <>
            <div className="tui-w-48">
              <DatePicker intent="primary"
              value={parseISO(date)}
              onChange={(d) => d && setDate(toISO(d))}
              minDate={parseISO(MIN_DATE)}
              maxDate={parseISO(TODAY)}
              presets={false}
              isClearable={false}
            />
            </div>
            <Button variant="outline" intent="default" onClick={() => setDate(TODAY)} disabled={date === TODAY}>Today</Button>
          </>
        }
      />
      <div className="tui-grid tui-gap-4 tui-grid-cols-2 xl:tui-grid-cols-4">
        <StatCard label="Present" value={count("Present")} icon="check" tone="success" />
        <StatCard label="Absent" value={count("Absent")} icon="close" tone="danger" />
        <StatCard label="Late" value={count("Late")} icon="clock" tone="warning" />
        <StatCard label="On leave" value={count("On leave")} icon="leave" tone="info" />
      </div>

      <section className="card">
        <FilterToolbar>
          <SearchField value={q} onChange={setQ} placeholder="Search employee" />
          <FilterSelect label="Department" allLabel="All departments" value={dept} onChange={setDept} options={departments.map((d) => ({ value: d.id, label: d.name }))} />
          <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={STATUSES.map((s) => ({ value: s, label: s }))} />
          <FilterSelect label="Location" allLabel="All locations" value={loc} onChange={setLoc} options={locations.map((l) => ({ value: l, label: l }))} />
        </FilterToolbar>
        <DataTable<Row>
          columns={columns}
          rows={rows}
          rowKey="employeeId"
          loading={loading}
          pageSize={10}
          noun="records"
          onRowClick={(r) => { setSelected(r); setCorrection(false); }}
          emptyTitle={records.length === 0 ? `No records for ${formatDate(date)}` : "No records match your filters"}
          mobileCard={isMobile ? (r) => (
            <button type="button" className="mobile-card" onClick={() => setSelected(r)}>
              <EmployeeSummary employee={r.employee} sub={r.department} />
              <div className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap tui-justify-between"><Text as="span" size="sm" color="secondary">{r.firstIn ?? "-"} to {r.lastOut ?? "-"}</Text><StatusBadge status={r.status} /></div>
            </button>
          ) : undefined}
        />
      </section>

      <DetailDrawer
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
        subtitle={selected ? formatDate(selected.date) : undefined}
        footer={<Button variant="outline" intent="tertiary" onClick={() => setCorrection(true)}>Request correction</Button>}
      >
        {selected && (
          <>
            <KeyValues items={[
              { label: "Status", value: <StatusBadge status={selected.status} /> },
              { label: "Department", value: selected.department },
              { label: "First in", value: selected.firstIn ?? "-" },
              { label: "Last out", value: selected.lastOut ?? "-" },
              { label: "Total hours", value: selected.hours ? `${selected.hours} h` : "-" },
            ]} />
            <div className="tui-flex tui-flex-col tui-gap-2">
              <div className="drawer-section__title">Punches</div>
              {selected.punches.length === 0 ? <Text as="p" size="sm" color="secondary">No punches recorded.</Text> : (
                <div className="timeline">
                  {selected.punches.map((p, i) => (
                    <div key={i} className="timeline__item"><strong>{p}</strong><Text as="span" size="xs" color="secondary">{["Check in", "Break start", "Break end", "Check out"][i] ?? "Punch"}</Text></div>
                  ))}
                </div>
              )}
            </div>
            {correction && <div className="banner banner--warning" role="status">Corrections are a visual demo here. No request was sent.</div>}
          </>
        )}
      </DetailDrawer>
    </div>
  );
}

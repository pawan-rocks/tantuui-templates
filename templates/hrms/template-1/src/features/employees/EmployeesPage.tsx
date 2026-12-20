import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { EmployeeAvatar, EmployeeSummary } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { RowMenu } from "../../components/common/RowMenu";
import { ConfirmDialog } from "../../components/common/Overlays";
import { Icon } from "../../components/common/Icon";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { employmentStatuses, locations } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { formatDate, fullName } from "../../lib/format";
import { useMediaQuery, useMockLoading } from "../../lib/hooks";
import type { Employee } from "../../types";
import { setLastEmployeeSearch } from "./listState";

type Row = Employee & { name: string; department: string };

const PAGE_SIZE = 8;

export function EmployeesPage() {
  const { employees, departments, getDepartment, setEmployeeStatus } = useDemoData();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const loading = useMockLoading(400);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [confirm, setConfirm] = useState<Employee | null>(null);

  const q = params.get("q") ?? "";
  const dept = params.get("dept") ?? "";
  const status = params.get("status") ?? "";
  const location = params.get("location") ?? "";
  const page = Number(params.get("page") ?? "1") || 1;

  // Remember list state so the detail page can link back to the same filters and page.
  useEffect(() => { setLastEmployeeSearch(params.toString()); }, [params]);

  const update = (patch: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    if (resetPage) next.delete("page");
    setParams(next, { replace: true });
  };

  const rows: Row[] = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return employees
      .filter((e) => !dept || e.departmentId === dept)
      .filter((e) => !status || e.status === status)
      .filter((e) => !location || e.location === location)
      .filter((e) => !needle || `${fullName(e)} ${e.id} ${e.email} ${e.designation}`.toLowerCase().includes(needle))
      .map((e) => ({ ...e, name: fullName(e), department: getDepartment(e.departmentId)?.name ?? "-" }));
  }, [employees, q, dept, status, location, getDepartment]);

  const open = (id: string) => navigate(`/employees/${id}`);

  const columns: DataColumn<Row>[] = [
    { key: "name", title: "Employee", dataIndex: "name", sorter: true, minWidth: "var(--tui-spacing-56)", prefix: (r) => <EmployeeAvatar name={r.name} />, subtitle: (r) => r.email },
    { key: "id", title: "ID", dataIndex: "id", sorter: true },
    { key: "designation", title: "Role", dataIndex: "designation", sorter: true },
    { key: "department", title: "Department", dataIndex: "department", sorter: true },
    { key: "location", title: "Location", dataIndex: "location", sorter: true },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
    { key: "joinDate", title: "Joined", dataIndex: "joinDate", sorter: true, render: (v: string) => formatDate(v) },
    {
      key: "actions", title: "", align: "right", width: "var(--tui-spacing-16)",
      render: (_, r) => (
        <RowMenu
          label={`Actions for ${r.name}`}
          items={[
            { label: "View", onClick: () => open(r.id) },
            { label: "Edit", onClick: () => navigate(`/employees/${r.id}/edit`) },
            r.status === "Inactive"
              ? { label: "Reactivate", onClick: () => setEmployeeStatus(r.id, "Active") }
              : { label: "Deactivate", danger: true, onClick: () => setConfirm(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title="Employees"
        description="Browse and manage everyone in your organization."
        actions={<Button intent="primary" leadingIcon={<Icon name="plus" size={16} />} onClick={() => navigate("/employees/new")}>Add employee</Button>}
      />
      <section className="card">
        <FilterToolbar>
          <SearchField value={q} onChange={(v) => update({ q: v })} placeholder="Search name, ID, email or role" />
          <FilterSelect label="Department" allLabel="All departments" value={dept} onChange={(v) => update({ dept: v })} options={departments.map((d) => ({ value: d.id, label: d.name }))} />
          <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={(v) => update({ status: v })} options={employmentStatuses.map((s) => ({ value: s, label: s }))} />
          <FilterSelect label="Location" allLabel="All locations" value={location} onChange={(v) => update({ location: v })} options={locations.map((l) => ({ value: l, label: l }))} />
        </FilterToolbar>
        <DataTable<Row>
          columns={columns}
          rows={rows}
          rowKey="id"
          pageSize={PAGE_SIZE}
          page={page}
          onPageChange={(p) => update({ page: p === 1 ? "" : String(p) }, false)}
          onRowClick={(r) => open(r.id)}
          loading={loading}
          noun="employees"
          emptyTitle="No employees found"
          emptyDescription="Try a different search or clear the filters."
          mobileCard={isMobile ? (r) => (
            <button type="button" className="mobile-card" onClick={() => open(r.id)}>
              <EmployeeSummary employee={r} sub={r.designation} />
              <div className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap tui-justify-between">
                <Text as="span" size="sm" color="secondary">{r.department} · {r.location}</Text>
                <StatusBadge status={r.status} />
              </div>
            </button>
          ) : undefined}
        />
      </section>

      <ConfirmDialog
        isOpen={!!confirm}
        title="Deactivate employee?"
        message={confirm ? `${fullName(confirm)} will be marked inactive. This is a demo action and can be undone by reactivating.` : ""}
        confirmLabel="Deactivate"
        intent="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={() => { if (confirm) setEmployeeStatus(confirm.id, "Inactive"); setConfirm(null); }}
      />
    </div>
  );
}

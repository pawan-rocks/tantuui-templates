import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button, FormField, Input, Textarea } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { EmployeeSummary } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer, Dialog } from "../../components/common/Overlays";
import { RowMenu } from "../../components/common/RowMenu";
import { Icon } from "../../components/common/Icon";
import { KeyValues } from "../../components/common/Forms";
import { EmptyState } from "../../components/common/States";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { useDemoData } from "../../app/providers/DemoData";
import { useMockLoading } from "../../lib/hooks";
import { fullName } from "../../lib/format";
import type { Department } from "../../types";

type Row = Department & { head: string; headCount: number };

export function DepartmentsPage() {
  const { departments, employees, getEmployee, upsertDepartment } = useDemoData();
  const loading = useMockLoading(350);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Department | "new" | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);

  const rows: Row[] = useMemo(
    () =>
      departments
        .filter((d) => !status || d.status === status)
        .filter((d) => !q.trim() || d.name.toLowerCase().includes(q.trim().toLowerCase()))
        .map((d) => {
          const head = getEmployee(d.headId);
          return { ...d, head: head ? fullName(head) : "-", headCount: employees.filter((e) => e.departmentId === d.id).length };
        }),
    [departments, employees, q, status, getEmployee],
  );

  const columns: DataColumn<Row>[] = [
    { key: "name", title: "Department", dataIndex: "name", sorter: true, subtitle: (r) => r.description },
    { key: "head", title: "Head", dataIndex: "head", sorter: true },
    { key: "headCount", title: "Employees", dataIndex: "headCount", sorter: true },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
    { key: "actions", title: "", align: "right", width: "var(--tui-spacing-16)", render: (_, r) => (
      <RowMenu label={`Actions for ${r.name}`} items={[{ label: "View members", onClick: () => setViewing(r.id) }, { label: "Edit", onClick: () => setEditing(r) }]} />
    ) },
  ];

  const viewed = departments.find((d) => d.id === viewing);
  const members = employees.filter((e) => e.departmentId === viewing);
  const viewedHead = viewed ? getEmployee(viewed.headId) : undefined;

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title="Departments"
        description="How your organization is structured."
        actions={<Button intent="primary" leadingIcon={<Icon name="plus" size={16} />} onClick={() => setEditing("new")}>Add department</Button>}
      />
      <section className="card">
        <FilterToolbar>
          <SearchField value={q} onChange={setQ} placeholder="Search departments" />
          <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={[{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }]} />
        </FilterToolbar>
        <DataTable<Row> columns={columns} rows={rows} rowKey="id" loading={loading} onRowClick={(r) => setViewing(r.id)} noun="departments" emptyTitle="No departments found" />
      </section>

      <DepartmentDialog
        key={editing === "new" ? "new" : editing?.id ?? "closed"}
        value={editing}
        onClose={() => setEditing(null)}
        onSave={(d) => { upsertDepartment(d); setEditing(null); }}
      />

      <DetailDrawer isOpen={!!viewed} onClose={() => setViewing(null)} title={viewed?.name ?? ""} subtitle={viewed?.description}>
        {viewed && (
          <>
            <KeyValues items={[
              { label: "Status", value: <StatusBadge status={viewed.status} /> },
              { label: "Head", value: viewedHead ? <Link to={`/employees/${viewedHead.id}`}>{fullName(viewedHead)}</Link> : "-" },
              { label: "Members", value: members.length },
            ]} />
            <div className="tui-flex tui-flex-col tui-gap-2">
              <div className="drawer-section__title">Reporting structure</div>
              {members.length === 0 ? <EmptyState title="No members" /> : (
                <div className="list list--bare">
                  {members.map((m) => (
                    <Link key={m.id} to={`/employees/${m.id}`} className="list__item list__item--link">
                      <EmployeeSummary employee={m} sub={m.id === viewed.headId ? "Department head" : m.designation} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}

function DepartmentDialog({ value, onClose, onSave }: { value: Department | "new" | null; onClose: () => void; onSave: (d: Department) => void }) {
  const { employees, departments } = useDemoData();
  const base: Department = value && value !== "new" ? value : { id: "", name: "", headId: employees[0]?.id ?? "", status: "Active", description: "" };
  const [d, setD] = useState<Department>(base);
  const [error, setError] = useState("");
  const save = () => {
    if (!d.name.trim()) return setError("Department name is required");
    onSave({ ...d, name: d.name.trim(), id: d.id || `d-${d.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${departments.length + 1}` });
  };
  return (
    <Dialog
      isOpen={value !== null}
      onClose={onClose}
      title={value === "new" ? "Add department" : "Edit department"}
      footer={<><Button variant="outline" intent="default" onClick={onClose}>Cancel</Button><Button intent="primary" onClick={save}>Save</Button></>}
    >
      <FormField label="Name" required htmlFor="dep-name" errorText={error}>
        <Input intent="primary" id="dep-name" value={d.name} isInvalid={!!error} onChange={(e) => { setD({ ...d, name: e.target.value }); setError(""); }} />
      </FormField>
      <FormField label="Department head" htmlFor="dep-head">
        <Select id="dep-head" value={d.headId} onChange={(e) => setD({ ...d, headId: e.target.value })}>
          {employees.filter((e) => e.status !== "Inactive").map((e) => <option key={e.id} value={e.id}>{fullName(e)}</option>)}
        </Select>
      </FormField>
      <FormField label="Status" htmlFor="dep-status">
        <Select id="dep-status" value={d.status} onChange={(e) => setD({ ...d, status: e.target.value as Department["status"] })}>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </Select>
      </FormField>
      <FormField label="Description" htmlFor="dep-desc">
        <Textarea intent="primary" id="dep-desc" rows={3} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} />
      </FormField>
    </Dialog>
  );
}

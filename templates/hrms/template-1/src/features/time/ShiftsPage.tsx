import { useState } from "react";
import { Button, FormField, Input } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { StatusBadge } from "../../components/common/StatusBadge";
import { RowMenu } from "../../components/common/RowMenu";
import { Dialog } from "../../components/common/Overlays";
import { Icon } from "../../components/common/Icon";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { useDemoData } from "../../app/providers/DemoData";
import { useMockLoading } from "../../lib/hooks";
import type { Shift } from "../../types";

export function ShiftsPage() {
  const { shifts, upsertShift } = useDemoData();
  const loading = useMockLoading(300);
  const [editing, setEditing] = useState<Shift | "new" | null>(null);

  const columns: DataColumn<Shift>[] = [
    { key: "name", title: "Shift", dataIndex: "name", sorter: true },
    { key: "time", title: "Time", render: (_, s) => `${s.start} - ${s.end}` },
    { key: "break", title: "Break", dataIndex: "breakMinutes", render: (v: number) => `${v} min` },
    { key: "assigned", title: "Assigned employees", dataIndex: "assigned", sorter: true },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
    { key: "a", title: "", align: "right", width: "var(--tui-spacing-16)", render: (_, s) => <RowMenu label={`Actions for ${s.name}`} items={[{ label: "Edit", onClick: () => setEditing(s) }]} /> },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Shifts" description="Working-hour templates assigned to employees." actions={<Button intent="primary" leadingIcon={<Icon name="plus" size={16} />} onClick={() => setEditing("new")}>Create shift</Button>} />
      <section className="card">
        <DataTable<Shift> columns={columns} rows={shifts} rowKey="id" loading={loading} noun="shifts" />
      </section>
      <ShiftDialog key={editing === "new" ? "new" : editing?.id ?? "closed"} value={editing} onClose={() => setEditing(null)} onSave={(s) => { upsertShift(s); setEditing(null); }} />
    </div>
  );
}

function ShiftDialog({ value, onClose, onSave }: { value: Shift | "new" | null; onClose: () => void; onSave: (s: Shift) => void }) {
  const { shifts } = useDemoData();
  const [s, setS] = useState<Shift>(value && value !== "new" ? value : { id: "", name: "", start: "09:00", end: "18:00", breakMinutes: 60, assigned: 0, status: "Active" });
  const [error, setError] = useState("");
  const save = () => {
    if (!s.name.trim()) return setError("Shift name is required");
    if (s.start >= s.end) return setError("End time must be after start time");
    onSave({ ...s, name: s.name.trim(), id: s.id || `sh-${shifts.length + 1}` });
  };
  return (
    <Dialog isOpen={value !== null} onClose={onClose} title={value === "new" ? "Create shift" : "Edit shift"} footer={<><Button variant="outline" intent="default" onClick={onClose}>Cancel</Button><Button intent="primary" onClick={save}>Save</Button></>}>
      <FormField label="Name" required htmlFor="sh-name" errorText={error}>
        <Input intent="primary" id="sh-name" value={s.name} isInvalid={!!error} onChange={(e) => { setS({ ...s, name: e.target.value }); setError(""); }} />
      </FormField>
      <div className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 tui-gap-4">
        <FormField label="Start" htmlFor="sh-start"><Input intent="primary" id="sh-start" type="time" value={s.start} onChange={(e) => setS({ ...s, start: e.target.value })} /></FormField>
        <FormField label="End" htmlFor="sh-end"><Input intent="primary" id="sh-end" type="time" value={s.end} onChange={(e) => setS({ ...s, end: e.target.value })} /></FormField>
        <FormField label="Break (minutes)" htmlFor="sh-break"><Input intent="primary" id="sh-break" type="number" min={0} value={s.breakMinutes} onChange={(e) => setS({ ...s, breakMinutes: Number(e.target.value) })} /></FormField>
        <FormField label="Status" htmlFor="sh-status">
          <Select id="sh-status" value={s.status} onChange={(e) => setS({ ...s, status: e.target.value as Shift["status"] })}><option>Active</option><option>Inactive</option></Select>
        </FormField>
      </div>
    </Dialog>
  );
}

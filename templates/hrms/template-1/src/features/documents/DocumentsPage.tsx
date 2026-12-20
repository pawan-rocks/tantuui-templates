import { useMemo, useState } from "react";
import { Button, DatePicker, FormField, Input, Text } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer, Dialog } from "../../components/common/Overlays";
import { KeyValues } from "../../components/common/Forms";
import { Icon } from "../../components/common/Icon";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { documentCategories, TODAY } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { useMockLoading } from "../../lib/hooks";
import { formatDate, fullName, parseISO, toISO } from "../../lib/format";
import type { DocumentCategory, HrDocument } from "../../types";

type Row = HrDocument & { owner: string };

export function DocumentsPage() {
  const { documents, employees, nameOf, addDocument } = useDemoData();
  const loading = useMockLoading(350);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<DocumentCategory | "">("");
  const [preview, setPreview] = useState<Row | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const rows: Row[] = useMemo(
    () =>
      documents
        .filter((d) => !category || d.category === category)
        .filter((d) => !q.trim() || d.name.toLowerCase().includes(q.trim().toLowerCase()))
        .map((d) => ({ ...d, owner: d.employeeId ? nameOf(d.employeeId) : "Company" })),
    [documents, category, q, nameOf],
  );

  const cols: DataColumn<Row>[] = [
    { key: "name", title: "Document", dataIndex: "name", sorter: true, render: (v: string) => (<span className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap"><Icon name="documents" size={18} />{v}</span>) },
    { key: "owner", title: "Employee", dataIndex: "owner", sorter: true },
    { key: "category", title: "Category", dataIndex: "category", sorter: true },
    { key: "updatedOn", title: "Updated", dataIndex: "updatedOn", sorter: true, render: (v: string) => formatDate(v) },
    { key: "visibility", title: "Visibility", dataIndex: "visibility" },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
    { key: "a", title: "", align: "right", render: (_, r) => <Button size="sm" variant="plain" intent="tertiary" leadingIcon={<Icon name="eye" size={16} />} onClick={(e) => { e.stopPropagation(); setPreview(r); }}>Preview</Button> },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Documents" description="Policies, contracts and employee files." actions={<Button intent="primary" leadingIcon={<Icon name="upload" size={16} />} onClick={() => setUploadOpen(true)}>Upload document</Button>} />
      <section className="card">
        <FilterToolbar>
          <SearchField value={q} onChange={setQ} placeholder="Search documents" />
          <FilterSelect label="Category" allLabel="All categories" value={category} onChange={(v) => setCategory(v as DocumentCategory | "")} options={documentCategories.map((c) => ({ value: c, label: c }))} />
        </FilterToolbar>
        <DataTable<Row> columns={cols} rows={rows} rowKey="id" loading={loading} noun="documents" onRowClick={setPreview} emptyTitle="No documents found" />
      </section>

      <DetailDrawer isOpen={!!preview} onClose={() => setPreview(null)} title={preview?.name ?? ""} subtitle={preview?.category}>
        {preview && (
          <>
            <div className="empty" aria-label="Document preview placeholder">
              <span className="empty__icon"><Icon name="documents" size={24} /></span>
              <Text as="p" size="sm" color="secondary">Mock preview. No file content is stored in this template.</Text>
            </div>
            <KeyValues items={[
              { label: "Employee", value: preview.owner },
              { label: "Updated", value: formatDate(preview.updatedOn) },
              { label: "Visibility", value: preview.visibility },
              { label: "Status", value: <StatusBadge status={preview.status} /> },
              { label: "Expiry", value: preview.expiry ? formatDate(preview.expiry) : "None" },
              { label: "Size", value: `${preview.sizeKb} KB` },
            ]} />
          </>
        )}
      </DetailDrawer>

      <UploadDialog
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        employeeOptions={employees.filter((e) => e.status !== "Inactive").map((e) => ({ value: e.id, label: fullName(e) }))}
        onSave={(d) => { addDocument(d); setUploadOpen(false); }}
        nextId={`doc-${documents.length + 1}`}
      />
    </div>
  );
}

function UploadDialog({
  isOpen, onClose, onSave, employeeOptions, nextId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (d: HrDocument) => void;
  employeeOptions: { value: string; label: string }[];
  nextId: string;
}) {
  const [fileName, setFileName] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("Policy");
  const [owner, setOwner] = useState("");
  const [expiry, setExpiry] = useState<Date | null>(null);
  const [error, setError] = useState("");

  const save = () => {
    if (!fileName.trim()) return setError("Choose a file (name only; nothing is uploaded)");
    onSave({
      id: nextId, name: fileName.trim(), employeeId: owner || null, category, updatedOn: TODAY,
      visibility: owner ? "HR only" : "Everyone", status: "Draft", expiry: expiry ? toISO(expiry) : undefined, sizeKb: 100,
    });
    setFileName(""); setOwner(""); setExpiry(null); setError("");
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Upload document"
      subtitle="Demo only. Only the file name is kept in memory."
      footer={<><Button variant="outline" intent="default" onClick={onClose}>Cancel</Button><Button intent="primary" onClick={save}>Add document</Button></>}
    >
      <FormField label="File" required htmlFor="up-file" errorText={error}>
        <Input intent="primary" id="up-file" type="file" isInvalid={!!error} onChange={(e) => { setFileName(e.target.files?.[0]?.name ?? ""); setError(""); }} />
      </FormField>
      <FormField label="Category" htmlFor="up-cat">
        <Select id="up-cat" value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)}>
          {documentCategories.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </FormField>
      <FormField label="Owner" htmlFor="up-owner" helperText="Leave empty for a company document.">
        <Select id="up-owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="">Company</option>
          {employeeOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </FormField>
      <FormField label="Expiry date" htmlFor="up-exp">
        <DatePicker intent="primary" value={expiry} onChange={setExpiry} presets={false} minDate={parseISO(TODAY)} placeholder="No expiry" />
      </FormField>
    </Dialog>
  );
}

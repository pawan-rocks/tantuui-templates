"use client";
import { useState, type FormEvent } from "react";
import { Button, Checkbox, DatePicker, Dropdown, FormField, Input, Text, Textarea } from "@/shared/ui";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { CsvImportDrawer } from "@/shared/components/CsvImportDrawer";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { startOfToday } from "@/shared/utils/day";
import { Icon } from "@/shared/components/Icon";
import { members, priorities, statuses, type Project, type ProjectPriority, type ProjectStatus } from "../data";
import { allColumns, defaultFilters, useProjects } from "../ProjectsContext";
import { fromIso, toCsv, toIso } from "../utils";
import { download } from "@/shared/utils/csv";
import { addDays } from "@/shared/utils/day";

const ME = "AJ";
const FORM_ID = "project-form";
const statusOptions = statuses.map((s) => ({ value: s, label: s }));
const priorityOptions = priorities.map((p) => ({ value: p, label: p }));
const memberOptions = members.map((m) => ({ value: m.initials, label: m.name }));
const iconOptions = [
  { value: "folder", label: "Folder" },
  { value: "smartphone", label: "Mobile" },
  { value: "web", label: "Web" },
  { value: "school", label: "Education" },
  { value: "favorite", label: "Health" },
  { value: "target", label: "Strategy" },
  { value: "database", label: "Data" },
].map((o) => ({ ...o, titlePrefixIcon: <Icon name={o.value} size="sm" /> }));


/** Renders whichever drawer is open, plus the delete confirmation. */
export function ProjectDrawers() {
  const { drawer, closeDrawer } = useProjects();
  return (
    <>
      <ProjectFormDrawer />
      <ImportDrawer isOpen={drawer?.type === "import"} onClose={closeDrawer} />
      <ExportDrawer isOpen={drawer?.type === "export"} onClose={closeDrawer} />
      <ViewsDrawer isOpen={drawer?.type === "views"} onClose={closeDrawer} />
      <ColumnsDrawer isOpen={drawer?.type === "columns"} onClose={closeDrawer} />
      <DeleteConfirm />
    </>
  );
}

/* ---------------------------------------------------------------- Create / edit */

function ProjectFormDrawer() {
  const { drawer, closeDrawer, projects } = useProjects();
  const editing = drawer?.type === "edit" ? projects.find((p) => p.id === drawer.id) : undefined;
  const isOpen = drawer?.type === "create" || !!editing;
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={closeDrawer}
      title={editing ? "Edit project" : "Create project"}
      subtitle={editing ? editing.name : "Add a project to the portfolio"}
      width="640px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={closeDrawer}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form={FORM_ID}>{editing ? "Save changes" : "Create project"}</Button>
        </>
      }
    >
      {/* Keyed so every open starts from a fresh form */}
      {isOpen && <ProjectForm key={editing?.id ?? "new"} project={editing} />}
    </ResponsiveDrawer>
  );
}

function ProjectForm({ project }: { project?: Project }) {
  const { addProject, updateProject, closeDrawer } = useProjects();
  const today = startOfToday();
  const [name, setName] = useState(project?.name ?? "");
  const [desc, setDesc] = useState(project?.desc ?? "");
  const [icon, setIcon] = useState(project?.icon ?? "folder");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "Pending");
  const [priority, setPriority] = useState<ProjectPriority>(project?.priority ?? "Medium");
  const [team, setTeam] = useState<string[]>(project?.team ?? [ME]);
  const [start, setStart] = useState<Date | null>(project ? fromIso(project.start) : today);
  const [deadline, setDeadline] = useState<Date | null>(project ? fromIso(project.deadline) : null);
  const [progress, setProgress] = useState(String(project?.progress ?? 0));
  const [atRisk, setAtRisk] = useState(project?.atRisk ?? false);
  const [submitted, setSubmitted] = useState(false);

  const progressNum = Number(progress);
  const errors = {
    name: !name.trim() ? "Enter a project name" : undefined,
    team: !team.length ? "Add at least one team member" : undefined,
    start: !start ? "Pick a start date" : undefined,
    deadline: !deadline ? "Pick a deadline" : start && deadline < start ? "Deadline must be on or after the start date" : undefined,
    progress: !Number.isInteger(progressNum) || progressNum < 0 || progressNum > 100 ? "Enter a whole number from 0 to 100" : undefined,
  };
  const shown = (k: keyof typeof errors) => (submitted ? errors[k] : undefined);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean) || !start || !deadline) return;
    const data = {
      name: name.trim(),
      desc: desc.trim(),
      icon,
      status,
      priority,
      team,
      start: toIso(start),
      deadline: toIso(deadline),
      progress: status === "Completed" ? 100 : progressNum,
      mine: team.includes(ME),
      atRisk,
    };
    if (project) updateProject(project.id, data);
    else addProject(data);
    closeDrawer();
  };

  return (
    <form id={FORM_ID} onSubmit={onSubmit} noValidate className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-3 tui-gap-3">
        <div className="sm:tui-col-span-2">
          <FormField label="Project name" required htmlFor="project-name" errorText={shown("name")}>
            <Input id="project-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Customer Portal" isInvalid={!!shown("name")} autoFocus maxLength={80} />
          </FormField>
        </div>
        <FormField label="Icon">
          <Dropdown aria-label="Icon" value={icon} options={iconOptions} leadingIcon={<Icon name={icon} size="sm" />} onChange={(v) => v && setIcon(v)} />
        </FormField>
      </div>
      <FormField label="Description" htmlFor="project-desc">
        <Textarea id="project-desc" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What is this project for?" rows={3} maxLength={200} />
      </FormField>
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-3">
        <FormField label="Status">
          <Dropdown aria-label="Status" value={status} options={statusOptions} onChange={(v) => v && setStatus(v as ProjectStatus)} />
        </FormField>
        <FormField label="Priority">
          <Dropdown aria-label="Priority" value={priority} options={priorityOptions} onChange={(v) => v && setPriority(v as ProjectPriority)} />
        </FormField>
      </div>
      <FormField label="Team" required errorText={shown("team")}>
        <Dropdown aria-label="Team" multiple values={team} options={memberOptions} onValuesChange={setTeam} isInvalid={!!shown("team")} placeholder="Select members" />
      </FormField>
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-3">
        <FormField label="Start date" required errorText={shown("start")}>
          {/* New projects can't start in the past; existing ones keep their history */}
          <DatePicker value={start} onChange={setStart} minDate={project ? undefined : today} isInvalid={!!shown("start")} />
        </FormField>
        <FormField label="Deadline" required errorText={shown("deadline")}>
          <DatePicker value={deadline} onChange={setDeadline} minDate={start ?? today} isInvalid={!!shown("deadline")} />
        </FormField>
      </div>
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-3 tui-items-end">
        <FormField label="Progress (%)" htmlFor="project-progress" errorText={shown("progress")}>
          <Input
            id="project-progress"
            type="number"
            min={0}
            max={100}
            step={1}
            value={status === "Completed" ? "100" : progress}
            disabled={status === "Completed"}
            onChange={(e) => setProgress(e.target.value)}
            isInvalid={!!shown("progress")}
          />
        </FormField>
        <Checkbox label="Flag as at risk" checked={atRisk} onChange={(e) => setAtRisk(e.target.checked)} />
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------- Import */

type ImportRow = Omit<Project, "id">;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
// Example row starts today and ends in 90 days
const template = () => {
  const today = toIso(new Date());
  return `name,description,status,priority,progress,team,start,deadline\nNew Project,Short description,Pending,Medium,0,AJ SM,${today},${addDays(today, 90)}\n`;
};

function validateRows(rows: string[][]): { valid: ImportRow[]; errors: string[] } {
  const [header, ...body] = rows;
  const cols = (header ?? []).map((h) => h.trim().toLowerCase());
  const idx = (k: string) => cols.indexOf(k);
  const missing = ["name", "status", "priority", "start", "deadline"].filter((k) => idx(k) < 0);
  if (missing.length) return { valid: [], errors: [`Missing column(s): ${missing.join(", ")}`] };
  const known = new Set(members.map((m) => m.initials));
  const valid: ImportRow[] = [];
  const errors: string[] = [];
  body.forEach((r, i) => {
    const get = (k: string) => (idx(k) >= 0 ? (r[idx(k)] ?? "").trim() : "");
    const line = i + 2;
    const status = get("status") as ProjectStatus;
    const priority = get("priority") as ProjectPriority;
    const progress = Number(get("progress") || 0);
    const team = get("team").split(/\s+/).filter((t) => known.has(t));
    const problems = [
      !get("name") && "name is empty",
      !statuses.includes(status) && `status must be one of ${statuses.join(", ")}`,
      !priorities.includes(priority) && `priority must be one of ${priorities.join(", ")}`,
      (!Number.isFinite(progress) || progress < 0 || progress > 100) && "progress must be 0-100",
      !ISO.test(get("start")) && "start must be yyyy-mm-dd",
      !ISO.test(get("deadline")) && "deadline must be yyyy-mm-dd",
      ISO.test(get("start")) && ISO.test(get("deadline")) && get("deadline") < get("start") && "deadline is before start",
    ].filter(Boolean);
    if (problems.length) {
      errors.push(`Row ${line}: ${problems.join("; ")}`);
      return;
    }
    valid.push({
      name: get("name").slice(0, 80),
      desc: get("description").slice(0, 200),
      icon: "folder",
      status,
      priority,
      progress: status === "Completed" ? 100 : Math.round(progress),
      team: team.length ? team : [ME],
      start: get("start"),
      deadline: get("deadline"),
      mine: team.includes(ME),
      atRisk: false,
    });
  });
  return { valid, errors };
}

function ImportDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { importProjects } = useProjects();
  return (
    <CsvImportDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Import projects"
      noun="projects"
      hint="Columns: name, description, status, priority, progress, team, start, deadline"
      templateName="projects-template.csv"
      template={template}
      validate={validateRows}
      onImport={importProjects}
    />
  );
}

/* ---------------------------------------------------------------- Export */

function ExportDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { projects, filtered, selected } = useProjects();
  const [scope, setScope] = useState<"filtered" | "selected" | "all">("filtered");
  const [format, setFormat] = useState<"csv" | "json">("csv");
  const rows = scope === "all" ? projects : scope === "selected" ? projects.filter((p) => selected.includes(p.id)) : filtered;
  const scopeOptions = [
    { value: "filtered", label: `Current view (${filtered.length})` },
    { value: "selected", label: `Selected rows (${selected.length})`, disabled: !selected.length },
    { value: "all", label: `All projects (${projects.length})` },
  ];
  const onExport = () => {
    const stamp = toIso(new Date());
    if (format === "csv") download(`projects-${stamp}.csv`, toCsv(rows), "text/csv");
    else download(`projects-${stamp}.json`, JSON.stringify(rows, null, 2), "application/json");
    onClose();
  };
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Export projects"
      subtitle="Download projects as a file"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button intent="indigo" size="md" disabled={!rows.length} leadingIcon={<Icon name="download" />} onClick={onExport}>
            Export {rows.length}
          </Button>
        </>
      }
    >
      <div className="tui-flex tui-flex-col tui-gap-4">
        <FormField label="Projects">
          <Dropdown aria-label="Projects to export" value={scope} options={scopeOptions} onChange={(v) => v && setScope(v as typeof scope)} />
        </FormField>
        <FormField label="Format">
          <Dropdown
            aria-label="Format"
            value={format}
            options={[{ value: "csv", label: "CSV (Excel, Sheets)" }, { value: "json", label: "JSON" }]}
            onChange={(v) => v && setFormat(v as typeof format)}
          />
        </FormField>
      </div>
    </ResponsiveDrawer>
  );
}

/* ---------------------------------------------------------------- Saved views */

function ViewsDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { views, saveView, deleteView, replaceFilters } = useProjects();
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const onSave = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setError("Enter a view name");
    if (views.some((v) => v.name.toLowerCase() === n.toLowerCase())) return setError("A view with this name already exists");
    saveView(n);
    setName("");
    setError(undefined);
  };
  return (
    <ResponsiveDrawer isOpen={isOpen} onClose={onClose} title="Manage views" subtitle="Save the current tab and filters to reuse later">
      <div className="tui-flex tui-flex-col tui-gap-5">
        <form onSubmit={onSave} noValidate className="tui-flex tui-items-start tui-gap-2">
          <div className="tui-flex-1">
            <FormField label="Save current view as" htmlFor="view-name" errorText={error}>
              <Input id="view-name" value={name} maxLength={40} placeholder="e.g. High priority, Sneha" isInvalid={!!error} onChange={(e) => { setName(e.target.value); setError(undefined); }} />
            </FormField>
          </div>
          <div className="tui-pt-6">
            <Button intent="indigo" size="md" type="submit">Save</Button>
          </div>
        </form>
        <div className="tui-flex tui-flex-col tui-gap-2">
          <Text as="h3" size="sm" weight="semibold">Saved views</Text>
          {views.length === 0 ? (
            <Text size="xs" color="secondary">No saved views yet.</Text>
          ) : (
            <ul className="tui-flex tui-flex-col tui-gap-2">
              {views.map((v) => (
                <li key={v.id} className="tui-flex tui-items-center tui-justify-between tui-gap-2 tui-p-3 tui-rounded-lg tui-border-1 tui-border-coal-200">
                  <Text size="sm" weight="medium" className="tui-truncate">{v.name}</Text>
                  <div className="tui-flex tui-gap-1 tui-shrink-0">
                    <Button size="sm" variant="outline" onClick={() => { replaceFilters({ ...defaultFilters, ...v.filters }); onClose(); }}>Apply</Button>
                    <Button size="sm" variant="plain" intent="danger" aria-label={`Delete view ${v.name}`} onClick={() => deleteView(v.id)}>
                      <Icon name="delete" size="md" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ResponsiveDrawer>
  );
}

/* ---------------------------------------------------------------- Columns */

function ColumnsDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { visibleColumns, setVisibleColumns } = useProjects();
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Columns"
      subtitle="Choose which columns the table shows"
      footer={
        <>
          <Button variant="outline" size="md" onClick={() => setVisibleColumns(allColumns.map((c) => c.key))}>Reset</Button>
          <Button intent="indigo" size="md" onClick={onClose}>Done</Button>
        </>
      }
    >
      <CheckboxGroup
        label="Visible columns"
        helperText="Name is always shown."
        options={allColumns.map((c) => ({ value: c.key, label: c.label }))}
        values={visibleColumns}
        onChange={setVisibleColumns}
      />
    </ResponsiveDrawer>
  );
}

/* ---------------------------------------------------------------- Delete */

function DeleteConfirm() {
  const { pendingDelete, setPendingDelete, deleteProject } = useProjects();
  return (
    <ConfirmDialog
      isOpen={!!pendingDelete}
      title="Delete project?"
      confirmLabel="Delete"
      onClose={() => setPendingDelete(null)}
      onConfirm={() => pendingDelete && deleteProject(pendingDelete.id)}
    >
      <strong>{pendingDelete?.name}</strong> will be removed from the project list.
    </ConfirmDialog>
  );
}

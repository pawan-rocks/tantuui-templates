"use client";
import { useState } from "react";
import { Button, Dropdown, FormField } from "@/shared/ui";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { Icon } from "@/shared/components/Icon";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { csvCell, download } from "@/shared/utils/csv";
import { toIso } from "@/shared/utils/day";
import { useAnalytics } from "../AnalyticsContext";
import { seedProjects } from "@/features/projects/data";
import { kpis, longDate, progressTrend, resources, statusDistribution, taskCompletion, teamUtilization } from "../data";

type Table = { title: string; headers: string[]; rows: (string | number)[][] };
type SectionId = "kpis" | "trend" | "status" | "projects" | "tasks" | "team" | "resources";

const sections: { id: SectionId; label: string }[] = [
  { id: "kpis", label: "KPI summary" },
  { id: "trend", label: "Project progress trend (daily)" },
  { id: "status", label: "Project status distribution" },
  { id: "projects", label: "Projects by progress" },
  { id: "tasks", label: "Task completion (daily)" },
  { id: "team", label: "Team utilization" },
  { id: "resources", label: "Resource allocation" },
];

function buildTable(id: SectionId, start: Date, end: Date): Table {
  switch (id) {
    case "kpis":
      return { title: "KPI summary", headers: ["Metric", "Value", "Change"], rows: kpis.map((k) => [k.label, k.value, k.change]) };
    case "trend":
      return {
        title: "Project progress trend",
        headers: ["Date", "Completed %", "In progress %", "Pending %"],
        rows: progressTrend(start, end).map((p) => [toIso(p.date), p.completed, p.inProgress, p.pending]),
      };
    case "status":
      return { title: "Project status distribution", headers: ["Status", "Projects", "Share %"], rows: statusDistribution().map((d) => [d.status, d.count, d.pct]) };
    case "projects":
      return {
        title: "Projects by progress",
        headers: ["Project", "Status", "Progress %", "Deadline"],
        // Dated from the real today, not the build day
        rows: seedProjects(toIso(new Date()))
          .sort((a, b) => b.progress - a.progress)
          .map((p) => [p.name, p.status, p.progress, p.deadline]),
      };
    case "tasks": {
      const t = taskCompletion(start, end);
      return {
        title: `Task completion (${t.completed} of ${t.total}, ${t.change}% vs previous period)`,
        headers: ["Date", "Created", "Completed"],
        rows: t.daily.map((d) => [toIso(d.date), d.created, d.completed]),
      };
    }
    case "team": {
      const u = teamUtilization(start, end);
      return { title: "Team utilization", headers: ["Metric", "Value"], rows: [["Average utilization %", u.value], ["Change vs previous period (pts)", u.change]] };
    }
    case "resources":
      return {
        title: "Resource allocation",
        headers: ["Member", "Role", "Active projects", "Allocated h", "Capacity h", "Utilization %"],
        rows: resources.map((r) => [r.name, r.role, r.activeProjects, r.allocated, r.capacity, r.utilization]),
      };
  }
}

export function ExportDrawer() {
  const { exportOpen, closeExport, start, end } = useAnalytics();
  const [chosen, setChosen] = useState<SectionId[]>(sections.map((s) => s.id));
  const [format, setFormat] = useState<"csv" | "json">("csv");

  const onExport = () => {
    const tables = chosen.map((id) => buildTable(id, start, end));
    const name = `analytics-${toIso(start)}-to-${toIso(end)}`;
    if (format === "csv") {
      // One file, one block per section separated by a blank line
      const csv = tables
        .map((t) => [csvCell(t.title), t.headers.map(csvCell).join(","), ...t.rows.map((r) => r.map(csvCell).join(","))].join("\n"))
        .join("\n\n");
      download(`${name}.csv`, csv, "text/csv");
    } else {
      const json = {
        range: { start: toIso(start), end: toIso(end) },
        sections: tables.map((t) => ({ title: t.title, rows: t.rows.map((r) => Object.fromEntries(t.headers.map((h, i) => [h, r[i]]))) })),
      };
      download(`${name}.json`, JSON.stringify(json, null, 2), "application/json");
    }
    closeExport();
  };

  return (
    <ResponsiveDrawer
      isOpen={exportOpen}
      onClose={closeExport}
      title="Export analytics"
      subtitle={`${longDate(start)} – ${longDate(end)}`}
      width="480px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={closeExport}>Cancel</Button>
          <Button intent="indigo" size="md" leadingIcon={<Icon name="download" />} disabled={!chosen.length} onClick={onExport}>
            Export
          </Button>
        </>
      }
    >
      <div className="tui-flex tui-flex-col tui-gap-5">
        <FormField label="Format">
          <Dropdown
            aria-label="Format"
            value={format}
            options={[{ value: "csv", label: "CSV (Excel, Sheets)" }, { value: "json", label: "JSON" }]}
            onChange={(v) => v && setFormat(v as typeof format)}
          />
        </FormField>
        <CheckboxGroup
          label="Sections"
          required
          options={sections.map((x) => ({ value: x.id, label: x.label }))}
          values={chosen}
          onChange={setChosen}
          errorText={chosen.length ? undefined : "Choose at least one section"}
          action={
            <Button variant="plain" size="xs" intent="indigo" onClick={() => setChosen(chosen.length === sections.length ? [] : sections.map((x) => x.id))}>
              {chosen.length === sections.length ? "Clear all" : "Select all"}
            </Button>
          }
        />
      </div>
    </ResponsiveDrawer>
  );
}

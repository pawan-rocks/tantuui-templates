"use client";
import { useState } from "react";
import { Button, Dropdown, Input, Text, type TableColumn } from "@/shared/ui";
import { ResponsiveTable, TABLE_PAGE_SIZE } from "@/shared/components/ResponsiveTable";
import { Card } from "@/shared/components/Card";
import { Icon } from "@/shared/components/Icon";
import { Progress } from "@/shared/components/Progress";
import { Sparkline } from "@/shared/charts/Sparkline";
import { ViewAllDrawer } from "@/shared/components/ViewAllDrawer";
import { statuses, type Project } from "@/features/projects/data";
import { sparkline, topProjects } from "../data";

const TOP = 5;

// Seed sparklines from the id so each project keeps the same line
const seedOf = (p: Project) => Number(p.id.replace(/\D/g, "")) + 100;

function columns(withTrend: boolean): TableColumn<Project>[] {
  return [
    {
      key: "name",
      title: "Project",
      minWidth: "160px",
      render: (_, p) => (
        <span className="tui-flex tui-items-center tui-gap-2 tui-min-w-0">
          <Icon name={p.icon} size="lg" className="tui-text-indigo-600 tui-shrink-0" />
          <Text size="sm" weight="medium" className="tui-truncate">{p.name}</Text>
        </span>
      ),
    },
    {
      key: "progress",
      title: "Progress",
      minWidth: "160px",
      render: (_, p) => (
        <span className="tui-flex tui-items-center tui-gap-2">
          <Text size="xs" weight="semibold" className="tui-w-9 tui-shrink-0">{p.progress}%</Text>
          <Progress value={p.progress} label={`${p.name} progress`} barClassName="tui-bg-info-600" trackClassName="tui-bg-coal-100" />
        </span>
      ),
    },
    ...(withTrend
      ? [
          {
            key: "trend",
            title: "Trend",
            width: "96px",
            render: (_: unknown, p: Project) => (
              <Sparkline data={sparkline(seedOf(p), p.status !== "On Hold")} color={p.status === "Completed" ? "success500" : "info500"} width={80} height={28} label={`${p.name} trend`} />
            ),
          } satisfies TableColumn<Project>,
        ]
      : []),
  ];
}

function ProgressTable({ rows, withTrend = true }: { rows: Project[]; withTrend?: boolean }) {
  return (
    <ResponsiveTable
      columns={columns(withTrend)}
      dataSource={rows}
      rowKey="id"
      size="sm"
      noun="projects"
      empty={<Text as="p" size="sm" color="secondary" className="tui-py-6 tui-text-center">No projects match these filters.</Text>}
      renderCard={(p) => (
        <>
          <div className="tui-flex tui-items-center tui-justify-between tui-gap-3">
            <span className="tui-flex tui-items-center tui-gap-2 tui-min-w-0">
              <Icon name={p.icon} size="lg" className="tui-text-indigo-600 tui-shrink-0" />
              <Text as="span" size="sm" weight="semibold" className="tui-truncate">{p.name}</Text>
            </span>
            {withTrend && <Sparkline data={sparkline(seedOf(p), p.status !== "On Hold")} color={p.status === "Completed" ? "success500" : "info500"} width={72} height={24} label={`${p.name} trend`} />}
          </div>
          <span className="tui-flex tui-items-center tui-gap-2">
            <Text as="span" size="xs" weight="semibold" className="tui-w-9 tui-shrink-0">{p.progress}%</Text>
            <Progress value={p.progress} label={`${p.name} progress`} barClassName="tui-bg-info-600" trackClassName="tui-bg-coal-100" />
          </span>
        </>
      )}
    />
  );
}

const statusOptions = [{ value: "all", label: "Status: All" }, ...statuses.map((s) => ({ value: s, label: s }))];

/** Up to 6 rows: plain table. More: search and status filter; ResponsiveTable adds pages of 6. */
function FilterableProgressTable({ rows }: { rows: Project[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  if (rows.length <= TABLE_PAGE_SIZE) return <ProgressTable rows={rows} />;

  const q = query.trim().toLowerCase();
  const filtered = rows.filter((p) => (status === "all" || p.status === status) && (!q || `${p.name} ${p.desc}`.toLowerCase().includes(q)));
  const filtering = !!q || status !== "all";

  return (
    <div className="tui-flex tui-flex-col tui-gap-3">
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-2 md:tui-flex md:tui-items-center">
        <div className="md:tui-w-64">
          <Input
            size="sm"
            aria-label="Search projects"
            placeholder="Search projects..."
            leadingIcon={<Icon name="search" size="sm" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="md:tui-w-40">
          <Dropdown aria-label="Status" size="sm" variant="outline" value={status} options={statusOptions} onChange={(v) => setStatus(v ?? "all")} />
        </div>
        {filtering && (
          <Button variant="plain" size="sm" intent="indigo" onClick={() => { setQuery(""); setStatus("all"); }}>
            Clear all
          </Button>
        )}
      </div>
      {/* Keyed by the filters so a new filter starts on page 1 */}
      <ProgressTable key={`${q}|${status}`} rows={filtered} />
    </div>
  );
}

/** Overview card: top 5, full list in a drawer. */
export function TopProjects() {
  return (
    <Card
      title="Top Projects by Progress"
      info="Projects ranked by percent complete."
      className="tui-h-full"
      action={
        <ViewAllDrawer title="Projects by Progress" subtitle={`${topProjects.length} projects`} label="View all" arrow>
          <FilterableProgressTable rows={topProjects} />
        </ViewAllDrawer>
      }
    >
      <ProgressTable rows={topProjects.slice(0, TOP)} />
    </Card>
  );
}

/** Projects tab: every project. */
export function AllProjectsProgress() {
  return (
    <Card title="Progress by Project" info="Every project ranked by percent complete.">
      <FilterableProgressTable rows={topProjects} />
    </Card>
  );
}

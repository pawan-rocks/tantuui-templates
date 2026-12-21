"use client";
import { useMemo } from "react";
import { Table, Tag, Text, type TableColumn } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { EmptyState } from "@/shared/components/ViewControls";
import { StatusTag as SharedStatusTag } from "@/shared/components/StatusTag";
import { Progress } from "@/shared/components/Progress";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { Pagination } from "@/shared/components/Pagination";
import { ResponsiveTable, pinTableColumns } from "@/shared/components/ResponsiveTable";
import { AvatarStack } from "@/shared/components/AvatarStack";
import { teamHref } from "@/shared/utils/links";
import { priorities, priorityStyle, statuses, statusStyle, type Project } from "../data";
import { PAGE_SIZE, useProjects, type ColumnKey, type SortState } from "../ProjectsContext";
import { formatDate } from "../utils";

const MAX_AVATARS = 3;

function StatusTag({ status }: { status: Project["status"] }) {
  const s = statusStyle[status];
  return <SharedStatusTag label={status} intent={s.intent} icon={s.icon} />;
}

function PriorityTag({ priority }: { priority: Project["priority"] }) {
  const p = priorityStyle[priority];
  return <Tag label={priority} intent={p.intent} size="sm" leadingIcon={<Icon name={p.icon} size="xs" />} />;
}

function Team({ team }: { team: string[] }) {
  const extra = team.length - MAX_AVATARS;
  return <AvatarStack initials={team.slice(0, MAX_AVATARS)} more={extra > 0 ? extra : undefined} size="sm" hrefFor={teamHref} />;
}

function ProjectProgress({ p }: { p: Project }) {
  return (
    <div className="tui-flex tui-flex-col tui-gap-1 tui-w-28">
      <Text size="xs" weight="medium">{p.progress}%</Text>
      <Progress value={p.progress} label={`${p.name} progress`} />
    </div>
  );
}

function ProjectName({ p }: { p: Project }) {
  return (
    <div className="tui-flex tui-items-center tui-gap-3 tui-min-w-0">
      <span className="tui-w-9 tui-h-9 tui-shrink-0 tui-rounded-lg tui-bg-indigo-50 tui-text-indigo-600 tui-flex tui-items-center tui-justify-center" aria-hidden="true">
        <Icon name={p.icon} size="lg" />
      </span>
      <div className="tui-min-w-0">
        <Text as="div" size="sm" weight="semibold" className="tui-truncate">{p.name}</Text>
        <Text as="div" size="2xs" color="secondary" className="tui-truncate">{p.desc}</Text>
      </div>
    </div>
  );
}

/** "..." menu per project. Edit opens the drawer; Delete asks for confirmation in a modal. */
function RowActions({ p }: { p: Project }) {
  const { openDrawer, updateProject, setPendingDelete } = useProjects();
  return (
    <ActionMenu
      label={`Actions for ${p.name}`}
      items={[
        { id: "edit", label: "Edit project", icon: "edit", onSelect: () => openDrawer({ type: "edit", id: p.id }) },
        ...(p.status !== "Completed"
          ? [{ id: "complete", label: "Mark as completed", icon: "task_alt", onSelect: () => updateProject(p.id, { status: "Completed", progress: 100 }) }]
          : []),
        { id: "risk", label: p.atRisk ? "Clear at-risk flag" : "Flag as at risk", icon: "flag", onSelect: () => updateProject(p.id, { atRisk: !p.atRisk }) },
        { id: "delete", label: "Delete", icon: "delete", danger: true, onSelect: () => setPendingDelete(p) },
      ]}
    />
  );
}

const compareBy: Record<string, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  progress: (a, b) => a.progress - b.progress,
  start: (a, b) => a.start.localeCompare(b.start),
  deadline: (a, b) => a.deadline.localeCompare(b.deadline),
};

function sortRows(rows: Project[], sort: SortState) {
  const cmp = sort && compareBy[sort.columnKey];
  if (!sort || !cmp) return rows;
  const sorted = [...rows].sort(cmp);
  return sort.order === "desc" ? sorted.reverse() : sorted;
}

function buildColumns(visible: ColumnKey[]): TableColumn<Project>[] {
  const all: Record<ColumnKey, TableColumn<Project>> = {
    status: { key: "status", title: "Status", render: (_, r) => <StatusTag status={r.status} /> },
    progress: { key: "progress", title: "Progress", sorter: true, render: (_, r) => <ProjectProgress p={r} /> },
    team: { key: "team", title: "Team", render: (_, r) => <Team team={r.team} /> },
    start: { key: "start", title: "Start date", sorter: true, minWidth: "110px", render: (_, r) => <Text size="sm">{formatDate(r.start)}</Text> },
    deadline: { key: "deadline", title: "Deadline", sorter: true, minWidth: "110px", render: (_, r) => <Text size="sm">{formatDate(r.deadline)}</Text> },
    priority: { key: "priority", title: "Priority", render: (_, r) => <PriorityTag priority={r.priority} /> },
  };
  return [
    { key: "name", title: "Name", sorter: true, minWidth: "260px", render: (_, r) => <ProjectName p={r} /> },
    ...visible.map((k) => all[k]),
    { key: "actions", title: "Actions", align: "center", width: "72px", render: (_, r) => <RowActions p={r} /> },
  ];
}

/** Card content; the list item around it comes from ResponsiveTable (cards view) or the grouped grid. */
function ProjectCardBody({ p }: { p: Project }) {
  return (
    <>
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-2">
        <ProjectName p={p} />
        <RowActions p={p} />
      </div>
      <div className="tui-flex tui-flex-wrap tui-gap-2">
        <StatusTag status={p.status} />
        <PriorityTag priority={p.priority} />
      </div>
      <div className="tui-flex tui-items-center tui-gap-2">
        <Progress value={p.progress} label={`${p.name} progress`} />
        <Text size="xs" weight="semibold">{p.progress}%</Text>
      </div>
      <div className="tui-flex tui-items-center tui-justify-between">
        <Team team={p.team} />
        <Text size="xs" color="secondary">Due {formatDate(p.deadline)}</Text>
      </div>
    </>
  );
}

function ProjectCard({ p }: { p: Project }) {
  return (
    <li className="tui-flex tui-flex-col tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-white">
      <ProjectCardBody p={p} />
    </li>
  );
}

function groupRows(rows: Project[], by: "status" | "priority") {
  const keys: string[] = by === "status" ? statuses : priorities;
  return keys.map((k) => ({ key: k, rows: rows.filter((r) => r[by] === k) })).filter((g) => g.rows.length);
}

export function ProjectList() {
  const { filtered, sort, setSort, page, setPage, layout: chosenLayout, visibleColumns, selected, setSelected, filters } = useProjects();
  // Below md the table doesn't fit, so always show cards
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const layout = desktop ? chosenLayout : "grid";
  const columns = useMemo(() => buildColumns(visibleColumns), [visibleColumns]);
  const pinned = useMemo(() => pinTableColumns(columns, "48px"), [columns]);
  const sorted = useMemo(() => sortRows(filtered, sort), [filtered, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const groups = filters.groupBy === "none" ? [{ key: "", rows: pageRows }] : groupRows(pageRows, filters.groupBy);

  if (!sorted.length) {
    return <EmptyState icon="search_off" title="No projects match these filters" hint="Change the filters or clear them to see all projects." />;
  }

  // One ungrouped list (table or cards): it fills the screen and sizes its pages to it,
  // with a rows-per-page picker. Phones get the card list with fixed pages.
  if (filters.groupBy === "none") {
    return (
      <ResponsiveTable
        // A new filter or sort starts on page 1
        key={`${JSON.stringify(filters)}|${sort?.columnKey}${sort?.order}`}
        columns={columns}
        dataSource={sorted}
        rowKey="id"
        noun="projects"
        fit="screen"
        perPageKey={`projects-${layout}`}
        pageSize={PAGE_SIZE}
        view={layout === "list" ? "auto" : "cards"}
        cardColumns={3}
        renderCard={(p) => <ProjectCardBody p={p} />}
        sortState={sort}
        onSortChange={setSort}
        rowSelection={{
          type: "checkbox",
          selectedRowKeys: selected,
          // ResponsiveTable merges this page's selection with the other pages
          onChange: (keys) => setSelected(keys.map(String)),
        }}
      />
    );
  }

  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      {groups.map((g) => (
        <section key={g.key || "all"} aria-label={g.key || undefined} className="tui-flex tui-flex-col tui-gap-2">
          {g.key && (
            <Text as="h3" size="xs" weight="semibold" color="secondary" className="tui-uppercase">
              {g.key} ({g.rows.length})
            </Text>
          )}
          {layout === "list" ? (
            <div className="tui-overflow-x-auto">
              <Table
                columns={pinned}
                dataSource={g.rows}
                rowKey="id"
                sortState={sort}
                onSortChange={setSort}
                rowSelection={{
                  type: "checkbox",
                  fixed: true,
                  selectedRowKeys: selected,
                  onChange: (keys) => {
                    // Keep selections from other pages and groups
                    const visible = new Set(g.rows.map((r) => r.id));
                    setSelected([...selected.filter((id) => !visible.has(id)), ...keys.map(String)]);
                  },
                }}
              />
            </div>
          ) : (
            <ul className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-3 tui-gap-3">
              {g.rows.map((p) => <ProjectCard key={p.id} p={p} />)}
            </ul>
          )}
        </section>
      ))}
      <Pagination page={current} total={sorted.length} pageSize={PAGE_SIZE} onChange={setPage} noun="projects" />
    </div>
  );
}

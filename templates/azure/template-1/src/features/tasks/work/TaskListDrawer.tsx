"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Button, Pill, Text, type TableColumn } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { formatDayLong } from "@/shared/utils/day";
import { detailsHref } from "./board";
import { useWorkItems } from "./WorkItemsContext";
import { assigneeName, daysToComplete, workItemTypes, workStatuses, type WorkItem, type WorkStatus } from "./data";

const makeColumns = (onEdit: (id: string) => void): TableColumn<WorkItem>[] => [
  {
    key: "title",
    title: "Task",
    render: (_, r) => (
      <div className="tc-task">
        <Link href={detailsHref(r.id)} title={r.title} className="tui-block tui-truncate tui-text-coal-900 tui-font-semibold tui-text-sm tui-no-underline hover:tui-underline">{r.title}</Link>
        <Text as="span" size="2xs" color="secondary" className="tui-block tui-truncate">{r.id} · {assigneeName(r.assignee)} · P{r.priority} · {r.iteration}</Text>
      </div>
    ),
  },
  {
    key: "type",
    title: "Type",
    render: (_, r) => (
      <span className="tc-line tc-nowrap tui-gap-1">
        <span className="tc-line__icon" style={{ color: workItemTypes[r.type].color }} aria-hidden="true"><Icon name={workItemTypes[r.type].icon} size="sm" /></span>
        <Text as="span" size="sm">{workItemTypes[r.type].label}</Text>
      </span>
    ),
  },
  { key: "status", title: "Status", render: (_, r) => <span className="tc-line"><Pill size="sm" variant="subtle" intent={workStatuses[r.status].intent} label={workStatuses[r.status].label} /></span> },
  { key: "created", title: "Created", render: (_, r) => <span className="tc-nowrap">{formatDayLong(r.created)}</span> },
  { key: "completed", title: "Completed", render: (_, r) => <span className="tc-nowrap">{r.completed ? formatDayLong(r.completed) : "—"}</span> },
  { key: "days", title: "Days", align: "right", render: (_, r) => { const d = daysToComplete(r); return <span className="tc-nowrap">{d === undefined ? "—" : `${d} ${d === 1 ? "day" : "days"}`}</span>; } },
  { key: "hours", title: "Hours", align: "right", render: (_, r) => <span className="tc-nowrap">{r.hours ? `${r.hours} h` : "—"}</span> },
  {
    key: "actions",
    title: <span className="tui-sr-only">Actions</span>,
    align: "right",
    render: (_, r) => (
      <span className="tc-line tui-justify-end">
        <Button variant="plain" size="sm" intent="indigo" aria-label={`Edit ${r.id}`} aria-haspopup="dialog" onClick={() => onEdit(r.id)}>
          <Icon name="edit" size="sm" />
        </Button>
      </span>
    ),
  },
];

/** Tasks of one day, week, month or year: counts per status, then the list. Right drawer on desktop, bottom sheet on phones. */
export function TaskListDrawer({ title, subtitle, items, onClose, onAdd }: { title: string; subtitle?: string; items: WorkItem[] | null; onClose: () => void; onAdd?: () => void }) {
  const { openEdit } = useWorkItems();
  const columns = useMemo(() => makeColumns((id) => { onClose(); openEdit(id); }), [onClose, openEdit]);
  const list = items ?? [];
  const byStatus = (Object.keys(workStatuses) as WorkStatus[])
    .map((s) => ({ s, n: list.filter((i) => i.status === s).length }))
    .filter((x) => x.n > 0);
  const sorted = [...list].sort((a, b) => a.created.localeCompare(b.created) || a.id.localeCompare(b.id));
  return (
    <ResponsiveDrawer
      isOpen={items !== null}
      onClose={onClose}
      title={title}
      subtitle={subtitle ?? `${list.length} ${list.length === 1 ? "task" : "tasks"}`}
      width="min(960px, 100vw)"
      footer={
        <>
          {onAdd && (
            <span className="tui-mr-auto">
              <Button variant="outline" size="md" leadingIcon={<Icon name="add" />} onClick={onAdd}>Add task</Button>
            </span>
          )}
          <Button variant="outline" size="md" onClick={onClose}>Close</Button>
        </>
      }
    >
      <div className="tc-list tui-flex tui-flex-col tui-gap-3">
        {byStatus.length > 0 && (
          <ul className="tui-flex tui-flex-wrap tui-gap-2 tui-m-0 tui-p-0 tui-list-none" aria-label="Tasks by status">
            {byStatus.map(({ s, n }) => (
              <li key={s}><Pill size="sm" variant="subtle" intent={workStatuses[s].intent} label={`${workStatuses[s].label} · ${n}`} /></li>
            ))}
          </ul>
        )}
        <ResponsiveTable columns={columns} dataSource={sorted} rowKey="id" pageSize={8} fit="parent" perPageKey="task-list-drawer" noun="tasks" empty={<Text as="p" size="sm" color="secondary">No tasks in this period.</Text>} />
      </div>
    </ResponsiveDrawer>
  );
}

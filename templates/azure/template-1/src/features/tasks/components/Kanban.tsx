"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Dropdown, Tag, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Card } from "@/shared/components/Card";
import { useTasks } from "@/features/tasks/TasksContext";
import { sortTasks, type TaskSort } from "@/features/tasks/utils";
import { teamHref } from "@/shared/utils/links";
import { Avatar } from "@/shared/components/Avatar";
import { formatDayShort } from "@/shared/utils/day";
import { detailsHref } from "@/features/tasks/work/board";


const sortOptions = [
  { value: "priority", label: "Sort: Priority" },
  { value: "due", label: "Sort: Due date" },
  { value: "title", label: "Sort: Title" },
];
export function Kanban() {
  const [sort, setSort] = useState<TaskSort>("priority");
  const { columns, sprint, openAddTask, assignee, setAssignee } = useTasks();

  return (
    <Card
      title={`My Tasks (Kanban) · ${sprint}`}
      action={
        <div className="tui-w-full sm:tui-w-48">
          <Dropdown
            aria-label="Sort tasks"
            size="sm"
            value={sort}
            options={sortOptions}
            onChange={(v) => v && setSort(v as TaskSort)}
          />
        </div>
      }
    >
      {assignee && (
        <div className="tui-flex tui-items-center tui-gap-2 tui-mb-3" role="status">
          <Text size="xs" color="secondary">Showing tasks assigned to {assignee}</Text>
          <Button variant="plain" size="sm" intent="indigo" onClick={() => setAssignee(null)}>Show all</Button>
        </div>
      )}
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 lg:tui-grid-cols-4 tui-gap-3">
        {columns.map((col) => (
          <div key={col.id} className={`tui-rounded-lg tui-overflow-hidden ${col.contentBg || "tui-bg-white"} tui-border-1 ${col.borderBg || "tui-border-coal-200"}`}>
            <div className={`tui-flex tui-justify-between tui-items-center tui-px-3 tui-py-2 tui-text-sm tui-font-semibold ${col.headerBg} tui-border-b-1 ${col.borderBg || "tui-border-coal-200"}`}>
              <span>{col.title}</span>
              <Text size="xs">{col.count}</Text>
            </div>
            <div className="tui-flex tui-flex-col tui-gap-2 tui-p-2">
              {sortTasks(assignee ? col.tasks.filter((t) => t.assignee === assignee) : col.tasks, sort).map((task) => (
                <article
                  key={task.id}
                  className="tui-flex tui-flex-col tui-gap-2 tui-px-3 tui-py-2 tui-bg-white tui-rounded-md tui-border-1 tui-border-coal-200"
                >
                  <div className="tui-flex tui-items-center tui-gap-2 tui-text-xs tui-font-semibold">
                    <span className={`tui-w-2 tui-h-2 tui-rounded-full tui-shrink-0 ${task.dot}`} />
                    <Link href={detailsHref(task.id)} className="tui-text-coal-900 tui-no-underline hover:tui-underline tui-focus-ring" aria-label={`Open ${task.id}: ${task.title}`}>
                      {task.title}
                    </Link>
                  </div>
                  <div>
                    <Tag label={task.tag} intent={task.tagIntent} size="sm" />
                  </div>
                  <div className="tui-flex tui-justify-between tui-items-center">
                    <Text size="2xs" color="secondary"><time dateTime={task.due}>{formatDayShort(task.due)}</time></Text>
                    <Avatar initials={task.assignee} label={task.assignee} href={teamHref(task.assignee)} />
                  </div>
                </article>
              ))}
              <Button variant="plain" size="sm" intent="indigo" fullWidth leadingIcon={<Icon name="add" />} aria-haspopup="dialog" aria-label={`Add task to ${col.title}`} onClick={() => openAddTask(col.id)}>
                Add Task
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

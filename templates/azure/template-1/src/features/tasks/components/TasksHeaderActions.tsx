"use client";
import { Button } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useTasks, type TasksView } from "@/features/tasks/TasksContext";
import { useWorkItems } from "@/features/tasks/work/WorkItemsContext";

const views: { id: TasksView; label: string; icon: string }[] = [
  { id: "board", label: "Board", icon: "view_kanban" },
  { id: "calendar", label: "Calendar", icon: "calendar_month" },
];

/** View switch (Board or Calendar), Filter (board only) and Add Task for the active view. */
export function TasksHeaderActions() {
  const { view, setView } = useTasks();
  const { openCreate } = useWorkItems();
  return (
    <>
      <div role="group" aria-label="Tasks view" className="tui-flex tui-gap-1 tui-p-1 tui-rounded-lg tui-bg-white tui-border-1 tui-border-coal-200">
        {views.map((v) => (
          <Button
            key={v.id}
            size="sm"
            aria-pressed={view === v.id}
            variant={view === v.id ? "solid" : "plain"}
            intent={view === v.id ? "indigo" : "coal"}
            leadingIcon={<Icon name={v.icon} size="sm" />}
            aria-label={v.label}
            onClick={() => setView(v.id)}
          >
            {/* Icon only on phones, so the header fits */}
            <span className="tui-hidden sm:tui-inline">{v.label}</span>
          </Button>
        ))}
      </div>
      {view === "board" && (
        <span className="tui-hidden sm:tui-inline-flex">
          <Button variant="outline" size="md" leadingIcon={<Icon name="filter_list" />}>
            Filter
          </Button>
        </span>
      )}
      <Button intent="indigo" size="md" leadingIcon={<Icon name="add" />} aria-haspopup="dialog" onClick={() => openCreate()}>
        Add Task
      </Button>
    </>
  );
}

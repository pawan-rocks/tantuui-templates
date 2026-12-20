import type { Intent } from "@/shared/ui";
import type { ColumnId, Task } from "../data";
import { workItemTypes, type WorkItem, type WorkItemType, type WorkStatus } from "./data";

/** Which Board column a work item state belongs to. Dropped items are not on the Board. */
export const columnOf = (s: WorkStatus): ColumnId | null =>
  s === "todo" || s === "backlog" ? "todo"
  : s === "in_progress" || s === "dev_completed" ? "progress"
  : s === "on_qa" || s === "qa_completed" ? "review"
  : s === "done" ? "done"
  : null;

/** The state a new task gets when added from a Board column. */
export const statusOfColumn: Record<ColumnId, WorkStatus> = { todo: "todo", progress: "in_progress", review: "on_qa", done: "done" };

const typeIntent: Record<WorkItemType, Intent> = { epic: "warning", feature: "indigo", story: "info", task: "secondary", bug: "danger", issue: "danger", test: "success" };
const priorityDot = ["", "tui-bg-danger-500", "tui-bg-warning-500", "tui-bg-info-500", "tui-bg-coal-400"];

/** A work item as a Board card. */
export const toTask = (i: WorkItem): Task => ({
  id: i.id,
  title: i.title,
  tag: workItemTypes[i.type].label,
  tagIntent: typeIntent[i.type],
  due: i.target ?? i.created,
  assignee: i.assignee,
  dot: priorityDot[i.priority] ?? priorityDot[4],
});

export const detailsHref = (id: string) => `/tasks/details/?id=${encodeURIComponent(id)}`;

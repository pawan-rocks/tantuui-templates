import type { Column } from "./data";

export type TaskSort = "priority" | "due" | "title";

/** Returns a sorted copy. "priority" keeps the original (priority) order. */
export function sortTasks(tasks: Column["tasks"], sort: TaskSort): Column["tasks"] {
  const copy = [...tasks];
  if (sort === "title") copy.sort((a, b) => a.title.localeCompare(b.title));
  // ISO dates sort correctly as strings
  if (sort === "due") copy.sort((a, b) => a.due.localeCompare(b.due));
  return copy;
}

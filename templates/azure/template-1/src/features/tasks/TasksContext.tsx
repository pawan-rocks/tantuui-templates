"use client";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { boardColumns, type Column, type ColumnId } from "./data";
import { columnOf, statusOfColumn, toTask } from "./work/board";
import { sprintOf } from "./work/data";
import { useWorkItems } from "./work/WorkItemsContext";

export type TasksView = "board" | "calendar";

// The chosen view is remembered for the tab, so Back from a task's page returns to it
const VIEW_KEY = "tasks.view";
const viewListeners = new Set<() => void>();
const subscribeView = (cb: () => void) => {
  viewListeners.add(cb);
  return () => void viewListeners.delete(cb);
};
const readView = (): TasksView => (sessionStorage.getItem(VIEW_KEY) === "calendar" ? "calendar" : "board");
const writeView = (v: TasksView) => {
  sessionStorage.setItem(VIEW_KEY, v);
  viewListeners.forEach((l) => l());
};

interface TasksState {
  /** Board (current sprint) or Calendar */
  view: TasksView;
  setView: (v: TasksView) => void;
  /** Board columns for the current sprint, built from the shared work items */
  columns: Column[];
  sprint: string;
  /** Opens the Add task drawer, preset to a column's state */
  openAddTask: (status?: ColumnId) => void;
  /** Initials of the assignee the board is filtered to, or null for everyone */
  assignee: string | null;
  setAssignee: (a: string | null) => void;
}

const TasksContext = createContext<TasksState | null>(null);

/** Board and view state for the Tasks page. The tasks themselves live in the shared work items. */
export function TasksProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const { items, openCreate } = useWorkItems();
  const view = useSyncExternalStore(subscribeView, readView, () => "board" as TasksView);
  const [assignee, setAssignee] = useState<string | null>(null);
  const sprint = sprintOf(today);

  const columns = useMemo<Column[]>(() => {
    const inSprint = items.filter((i) => i.iteration === sprint && columnOf(i.status)).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
    return boardColumns.map((c) => {
      const tasks = inSprint.filter((i) => columnOf(i.status) === c.id).map(toTask);
      return { ...c, count: tasks.length, tasks };
    });
  }, [items, sprint]);

  const openAddTask = useCallback((status?: ColumnId) => openCreate(today, status ? statusOfColumn[status] : undefined), [openCreate, today]);
  const value = useMemo(() => ({ view, setView: writeView, columns, sprint, openAddTask, assignee, setAssignee }), [view, columns, sprint, openAddTask, assignee]);
  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used inside <TasksProvider>");
  return ctx;
}

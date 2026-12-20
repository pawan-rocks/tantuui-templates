"use client";
import type { ReactNode } from "react";
import { useTasks } from "@/features/tasks/TasksContext";
import { TaskCalendarView } from "@/features/tasks/calendar/TaskCalendarView";

/** Shows the board (passed in from the server page) or the calendar view. */
export function TasksViewSwitch({ board }: { board: ReactNode }) {
  const { view } = useTasks();
  return view === "calendar" ? <TaskCalendarView /> : board;
}

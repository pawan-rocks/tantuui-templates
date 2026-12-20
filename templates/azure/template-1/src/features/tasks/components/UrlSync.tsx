"use client";
import { Suspense } from "react";
import { useUrlParams } from "@/shared/hooks/useUrlParams";
import { useTasks } from "@/features/tasks/TasksContext";

/** `?assignee=<initials>` filters the board to one person. `?view=calendar` opens the calendar view. */
function Sync() {
  const { setAssignee, setView } = useTasks();
  useUrlParams((params) => {
    const assignee = params.get("assignee");
    if (assignee) setAssignee(assignee.toUpperCase());
    if (params.get("view") === "calendar") setView("calendar");
  });
  return null;
}

export function TasksUrlSync() {
  return (
    <Suspense fallback={null}>
      <Sync />
    </Suspense>
  );
}

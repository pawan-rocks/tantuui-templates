import { WorkItemsProvider } from "@/features/tasks/work/WorkItemsContext";
import { WorkItemDrawer } from "@/features/tasks/work/WorkItemDrawer";

/** Tasks, the calendar view and a task's page share one set of work items and one Add / Edit drawer. */
export default function TasksLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkItemsProvider>
      {children}
      <WorkItemDrawer />
    </WorkItemsProvider>
  );
}

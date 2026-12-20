import { Header } from "@/shared/layout/Header";
import { StatCards } from "@/features/tasks/components/StatCards";
import { Kanban } from "@/features/tasks/components/Kanban";
import { Timeline } from "@/features/tasks/components/Timeline";
import { Workload } from "@/features/tasks/components/Workload";
import { RightSidebar } from "@/features/tasks/components/RightSidebar";
import { TasksHeaderActions } from "@/features/tasks/components/TasksHeaderActions";
import { TasksViewSwitch } from "@/features/tasks/components/TasksViewSwitch";
import { TasksUrlSync } from "@/features/tasks/components/UrlSync";
import { TasksProvider } from "@/features/tasks/TasksContext";

export function TasksPage() {
  return (
    <TasksProvider>
      <Header title="Task" subtitle="Manage and track your team's work" searchPlaceholder="Search tasks" actions={<TasksHeaderActions />} />
      <TasksViewSwitch
        board={
          <div className="tui-flex tui-flex-col xl:tui-flex-row">
            <main className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col tui-gap-4 tui-p-4 md:tui-px-6">
              <StatCards />
              <Kanban />
              <div className="tui-grid tui-grid-cols-1 xl:tui-grid-cols-2 tui-gap-4">
                <Timeline />
                <Workload />
              </div>
            </main>
            <RightSidebar />
          </div>
        }
      />
      <TasksUrlSync />
    </TasksProvider>
  );
}

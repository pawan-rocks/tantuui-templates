import { TaskDetailsPage } from "@/features/tasks/work/TaskDetailsPage";

/** /tasks/details/?id=WI-1001. The id is a query parameter because tasks can be created at run time, which a static export cannot pre-build. */
export default function Page() {
  return <TaskDetailsPage />;
}

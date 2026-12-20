import { CompletionCard } from "./CompletionCard";
import { TodayTasks } from "./TodayTasks";
import { Upcoming } from "./Upcoming";
import { PriorityOverview } from "./PriorityOverview";
import styles from "./RightSidebar.module.css";
/** Right column. On xl+ it is a fixed-width panel that sticks below the header; below xl it stacks under the main content. */
export function RightSidebar() {
  return (
    <aside
      aria-label="Summary"
      className={`tui-flex tui-flex-col tui-gap-4 tui-py-4 tui-px-4 md:tui-px-6 xl:tui-pl-0 xl:tui-w-96 xl:tui-shrink-0 ${styles.aside}`}
    >
      <CompletionCard />
      <TodayTasks />
      <Upcoming />
      <PriorityOverview />
    </aside>
  );
}

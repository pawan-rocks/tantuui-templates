import { Header } from "@/shared/layout/Header";
import { Text } from "@/shared/ui";
import { Greeting } from "@/features/overview/components/Greeting";
import { KpiStrip } from "@/features/overview/components/KpiStrip";
import { ProjectAnalytics } from "@/features/overview/components/ProjectAnalytics";
import { ProjectsTable } from "@/features/overview/components/ProjectsTable";
import { RecentActivity } from "@/features/overview/components/RecentActivity";
import { OverallProgress } from "@/features/overview/components/OverallProgress";
import { ClockInOut } from "@/features/overview/components/ClockInOut";

export function OverviewPage() {
  return (
    <>
      <Header title="Overview" subtitle="A snapshot of your workspace" searchPlaceholder="Search anything..." />
      <main className="tui-flex tui-flex-col tui-gap-4 tui-p-4 md:tui-px-6">
        <div>
          <Greeting name="Dhruv" />
          <Text as="p" size="sm" color="secondary">Here&apos;s what&apos;s happening across your workspace today.</Text>
        </div>
        <KpiStrip />
        <div className="tui-grid tui-grid-cols-1 xl:tui-grid-cols-12 tui-gap-4">
          <div className="tui-min-w-0 xl:tui-col-span-5"><ProjectAnalytics /></div>
          <div className="tui-min-w-0 xl:tui-col-span-7"><ProjectsTable /></div>
        </div>
        <div className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-12 tui-gap-4">
          <div className="tui-min-w-0 xl:tui-col-span-5"><RecentActivity /></div>
          <div className="tui-min-w-0 xl:tui-col-span-3"><OverallProgress /></div>
          <div className="tui-min-w-0 md:tui-col-span-2 xl:tui-col-span-4"><ClockInOut /></div>
        </div>
      </main>
    </>
  );
}

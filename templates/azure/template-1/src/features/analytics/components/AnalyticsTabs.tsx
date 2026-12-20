"use client";
import { Text } from "@/shared/ui";
import { PageTabs } from "@/shared/components/PageTabs";
import { useAnalytics, type AnalyticsTab } from "../AnalyticsContext";
import { longDate } from "../data";
import { AnalyticsDateRange } from "./AnalyticsHeaderActions";
import { KpiCards } from "./KpiCards";
import { ProgressTrend } from "./ProgressTrend";
import { StatusDistribution } from "./StatusDistribution";
import { AllProjectsProgress, TopProjects } from "./ProjectProgressTable";
import { TaskCompletion, TasksTab } from "./TaskAnalytics";
import { ResourcesTab, TeamTab, TeamUtilization } from "./TeamAnalytics";

const tabs: { id: AnalyticsTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "projects", label: "Projects" },
  { id: "tasks", label: "Tasks" },
  { id: "team", label: "Team" },
  { id: "resources", label: "Resource Utilization" },
];

const PANEL_ID = "analytics-panel";

export function AnalyticsTabs() {
  const { tab, setTab, start, end } = useAnalytics();
  return (
    <div className="tui-flex tui-flex-col-reverse lg:tui-flex-row lg:tui-items-stretch tui-justify-between tui-gap-x-3 tui-border-b-1 tui-border-coal-200">
      <PageTabs tabs={tabs} value={tab} onChange={setTab} aria-label="Analytics sections" idPrefix="analytics" panelId={PANEL_ID} />
      <div className="tui-flex tui-items-center tui-gap-3 tui-py-2 tui-shrink-0">
        {/* The header holds the range from xl up */}
        <div className="tui-w-full sm:tui-w-72 xl:tui-hidden">
          <AnalyticsDateRange />
        </div>
        <Text size="xs" color="secondary" className="tui-hidden xl:tui-block" aria-live="polite">
          Showing {longDate(start)} – {longDate(end)}
        </Text>
      </div>
    </div>
  );
}

function Overview() {
  return (
    <>
      <KpiCards />
      <div className="tui-grid tui-grid-cols-1 xl:tui-grid-cols-3 tui-gap-4">
        <div className="xl:tui-col-span-2"><ProgressTrend /></div>
        <StatusDistribution />
      </div>
      <div className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-7 tui-gap-4">
        <div className="md:tui-col-span-2 xl:tui-col-span-3"><TopProjects /></div>
        <div className="xl:tui-col-span-2"><TaskCompletion /></div>
        <div className="xl:tui-col-span-2"><TeamUtilization /></div>
      </div>
    </>
  );
}

function Projects() {
  return (
    <>
      <KpiCards />
      <div className="tui-grid tui-grid-cols-1 xl:tui-grid-cols-3 tui-gap-4">
        <div className="xl:tui-col-span-2"><ProgressTrend /></div>
        <StatusDistribution />
      </div>
      <AllProjectsProgress />
    </>
  );
}

export function AnalyticsPanel() {
  const { tab } = useAnalytics();
  return (
    <div id={PANEL_ID} role="tabpanel" aria-labelledby={`analytics-tab-${tab}`} className="tui-flex tui-flex-col tui-gap-4">
      {tab === "overview" && <Overview />}
      {tab === "projects" && <Projects />}
      {tab === "tasks" && <TasksTab />}
      {tab === "team" && <TeamTab />}
      {tab === "resources" && <ResourcesTab />}
    </div>
  );
}

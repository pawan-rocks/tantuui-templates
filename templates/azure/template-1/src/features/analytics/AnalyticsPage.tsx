import { Header } from "@/shared/layout/Header";
import { AnalyticsProvider } from "./AnalyticsContext";
import { AnalyticsHeaderActions } from "./components/AnalyticsHeaderActions";
import { AnalyticsTabs, AnalyticsPanel } from "./components/AnalyticsTabs";
import { ExportDrawer } from "./components/ExportDrawer";

export function AnalyticsPage() {
  return (
    <AnalyticsProvider>
      <Header title="Analytics" subtitle="Portfolio, task and team performance" searchPlaceholder="Search reports" actions={<AnalyticsHeaderActions />} />
      <main className="tui-flex tui-flex-col tui-gap-4 tui-p-4 md:tui-px-6">
        <AnalyticsTabs />
        <AnalyticsPanel />
      </main>
      <ExportDrawer />
    </AnalyticsProvider>
  );
}

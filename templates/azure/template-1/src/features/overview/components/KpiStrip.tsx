import { StatCard, StatGrid } from "@/shared/components/StatCard";
import { overviewKpis } from "@/features/overview/data";

export function KpiStrip() {
  return (
    <div className="tui-bg-white tui-rounded-2xl tui-border-1 tui-border-coal-200 tui-p-4">
      <StatGrid label="Key metrics">
        {overviewKpis.map((k) => (
          <StatCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone="indigo" trend={{ text: k.change, srText: "vs. last period" }} />
        ))}
      </StatGrid>
    </div>
  );
}

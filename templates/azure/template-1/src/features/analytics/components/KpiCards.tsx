import { StatCard, StatGrid, type StatTone } from "@/shared/components/StatCard";
import { kpis, sparkline } from "../data";

const toneFor: Record<string, StatTone> = { "Total Projects": "info", "Active Projects": "success", "Completed Projects": "indigo", "At Risk Projects": "danger" };

export function KpiCards() {
  return (
    <StatGrid label="Project summary">
      {kpis.map((k) => (
        <StatCard
          key={k.label}
          label={k.label}
          value={k.value}
          icon={k.icon}
          tone={toneFor[k.label] ?? "indigo"}
          // "bad" = the number rose, which is bad news (red)
          trend={{ text: k.change, up: k.trend !== "down", good: k.trend === "up", srText: "vs. previous period" }}
          sparkline={{ data: sparkline(k.seed), color: k.spark }}
        />
      ))}
    </StatGrid>
  );
}

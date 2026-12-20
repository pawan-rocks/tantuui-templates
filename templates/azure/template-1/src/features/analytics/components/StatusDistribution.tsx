"use client";
import { Text } from "@/shared/ui";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";
import { Card } from "@/shared/components/Card";
import { projects, statusChart, statusDistribution } from "../data";

const SIZE = 200;

export function StatusDistribution() {
  const dist = statusDistribution();
  return (
    <Card title="Project Status Distribution" info="Current status of every project in the portfolio." className="tui-h-full tui-flex tui-flex-col">
      {/* Card stretches to the trend chart's height; centre donut + legend in the space left */}
      <div className="tui-flex-1 tui-flex tui-flex-col sm:tui-flex-row tui-items-center tui-justify-center tui-gap-8 tui-py-2">
        <div className="tui-relative tui-shrink-0" style={{ width: SIZE, height: SIZE }}>
          <Chart
            options={{
              chart: { type: "pie", height: SIZE, width: SIZE, margin: 0 },
              tooltip: { pointFormat: "<b>{point.y}</b> projects ({point.percentage:.0f}%)" },
              plotOptions: { pie: { innerSize: "68%", borderWidth: 3, borderColor: "#fff", dataLabels: { enabled: false }, startAngle: 0 } },
              series: [
                {
                  type: "pie",
                  name: "Projects",
                  data: dist.map((d) => ({ name: d.status, y: d.count, color: tone(statusChart[d.status].tone) })),
                },
              ],
            }}
          />
          {/* Centre label; pointer-events off so hovering the ring still shows tooltips */}
          <div className="tui-absolute tui-inset-0 tui-flex tui-flex-col tui-items-center tui-justify-center tui-pointer-events-none">
            <Text as="span" size="3xl" weight="bold">{projects.length}</Text>
            <Text as="span" size="sm" color="secondary">Projects</Text>
          </div>
        </div>
        <ul className="tui-flex tui-flex-col tui-gap-4 tui-w-full sm:tui-w-auto tui-min-w-0">
          {dist.map((d) => (
            <li key={d.status} className="tui-flex tui-items-center tui-justify-between tui-gap-6">
              <span className="tui-flex tui-items-center tui-gap-2">
                <span className={`tui-w-2_5 tui-h-2_5 tui-rounded-full ${statusChart[d.status].dot}`} aria-hidden="true" />
                <Text as="span" size="sm">{d.status}</Text>
              </span>
              <Text as="span" size="sm" weight="semibold" className="tui-whitespace-nowrap">
                {d.count} ({d.pct}%)
              </Text>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

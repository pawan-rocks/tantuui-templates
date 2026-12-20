"use client";

import { completion } from "@/features/tasks/data";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";

export function CompletionDonut() {
  return (
    <Chart
      options={{
        chart: { type: "pie", height: 130, width: 130, margin: 0 },
        tooltip: { pointFormat: "<b>{point.y}%</b>" },
        plotOptions: {
          pie: { innerSize: "68%", borderWidth: 2, dataLabels: { enabled: false } },
        },
        series: [
          {
            type: "pie",
            name: "Tasks",
            data: completion.map((c) => ({ name: c.name, y: c.y, color: tone(c.tone) })),
          },
        ],
      }}
    />
  );
}

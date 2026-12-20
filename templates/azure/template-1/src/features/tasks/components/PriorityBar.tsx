"use client";

import { priorities } from "@/features/tasks/data";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";

export function PriorityBar() {
  return (
    <Chart
      options={{
        chart: { type: "bar", height: 70, margin: [0, 0, 0, 0], spacing: [0, 0, 0, 0], reflow: true },
        xAxis: { visible: false, minPadding: 0, maxPadding: 0, startOnTick: false, endOnTick: false, categories: ["Tasks"] },
        yAxis: { visible: false, min: 0, minPadding: 0, maxPadding: 0, startOnTick: false, endOnTick: false },
        legend: { enabled: false },
        tooltip: { pointFormat: "{series.name}: <b>{point.y}</b>" },
        plotOptions: {
          series: { stacking: "normal", borderWidth: 0, clip: false },
          bar: { pointWidth: 10, borderRadius: 5 },
        },
        series: [...priorities].reverse().map((p) => ({
          type: "bar" as const,
          name: p.label,
          data: [p.count],
          color: tone(p.tone),
        })),
      }}
    />
  );
}

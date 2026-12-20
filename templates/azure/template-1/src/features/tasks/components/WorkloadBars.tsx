"use client";

import { workload } from "@/features/tasks/data";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";

export function WorkloadBars() {
  return (
    <Chart
      options={{
        chart: { type: "bar", height: 170 },
        xAxis: { categories: workload.map((w) => w.name), title: { text: undefined }, labels: { style: { textOverflow: "none", whiteSpace: "nowrap" } } },
        yAxis: { min: 0, max: 110, tickInterval: 25, title: { text: undefined }, labels: { format: "{value}%" } },
        legend: { enabled: false },
        tooltip: { valueSuffix: "%" },
        plotOptions: {
          bar: { borderRadius: 4, pointWidth: 10, dataLabels: { enabled: true, format: "{y}%", inside: false, crop: false, overflow: "allow" } },
        },
        series: [
          { type: "bar", name: "Workload", data: workload.map((w) => w.pct), color: tone("indigo600") },
        ],
      }}
    />
  );
}

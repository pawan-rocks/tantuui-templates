"use client";

import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";

export function CapacityDonut({ utilized, size = 200 }: { utilized: number; size?: number }) {
  return (
    <Chart
      options={{
        chart: { type: "pie", height: size, width: size, margin: 0 },
        tooltip: { pointFormat: "<b>{point.y}%</b>" },
        plotOptions: {
          pie: { innerSize: "70%", borderWidth: 0, dataLabels: { enabled: false } },
        },
        title: {
          text: `${utilized}%<br/>Capacity`,
          verticalAlign: "middle",
          y: 8,
          style: { fontSize: "12px", fontWeight: "600" },
        },
        series: [
          {
            type: "pie",
            name: "Capacity",
            data: [
              { name: "Utilized", y: utilized, color: tone("indigo600") },
              { name: "Available", y: 100 - utilized, color: tone("indigo100") },
            ],
          },
        ],
      }}
    />
  );
}

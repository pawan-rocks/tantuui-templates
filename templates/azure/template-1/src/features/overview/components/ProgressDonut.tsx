"use client";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";

export function ProgressDonut({ value }: { value: number }) {
  return (
    <Chart
      options={{
        chart: { type: "pie", height: 180, width: 180, margin: 0 },
        tooltip: { enabled: false },
        plotOptions: {
          pie: { innerSize: "72%", borderWidth: 0, borderRadius: 999, startAngle: 0, dataLabels: { enabled: false }, enableMouseTracking: false },
        },
        series: [
          {
            type: "pie",
            name: "Progress",
            data: [
              {
                name: "Completed",
                y: value,
                color: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, tone("indigo600")], [1, tone("indigo200")]] },
              },
              { name: "Remaining", y: 100 - value, color: tone("coal100") },
            ],
          },
        ],
      }}
    />
  );
}

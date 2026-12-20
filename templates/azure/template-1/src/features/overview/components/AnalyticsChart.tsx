"use client";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";
import { projectAnalytics as d } from "@/features/overview/data";

export function AnalyticsChart() {
  const blue = tone("indigo600");
  return (
    <Chart
      options={{
        chart: { type: "spline", height: 240, spacing: [12, 4, 0, 0] },
        legend: { enabled: false },
        xAxis: { categories: [...d.days], lineWidth: 0, tickLength: 0, labels: { style: { color: tone("coal500") } } },
        yAxis: {
          min: 1,
          max: 7.6,
          endOnTick: false,
          tickInterval: 1,
          title: { text: undefined },
          gridLineColor: tone("coal200"),
          // Left-aligned so the numbers start at the card's content edge, under the "Task" caption.
          // offset adds a 16px gap between the numbers and the plot area.
          offset: 16,
          labels: { align: "left", x: 0, reserveSpace: true, style: { color: tone("coal600") } },
        },
        tooltip: { shared: true, valueDecimals: 1 },
        plotOptions: { spline: { lineWidth: 2.5, marker: { enabled: false } } },
        series: [
          { type: "spline", name: "Last week", data: [...d.lastWeek], color: tone("coal400"), lineWidth: 2 },
          {
            type: "spline",
            name: "This week",
            color: blue,
            data: d.thisWeek.map((y, i) =>
              i === d.highlight.index
                ? {
                    y,
                    marker: { enabled: true, symbol: "circle", radius: 7, fillColor: "#fff", lineWidth: 2.5, lineColor: blue },
                    dataLabels: {
                      enabled: true,
                      useHTML: true,
                      y: -14,
                      format: `<span style="display:inline-flex;align-items:center;gap:4px;padding:4px 8px;background:#fff;border:1px solid ${tone("coal200")};border-radius:6px;box-shadow:0 1px 2px rgb(0 0 0 / .06);font-size:12px;font-weight:500;color:${tone("coal800")}"><span class="material-symbols-outlined" style="font-size:16px;color:${blue}">trending_up</span>${d.highlight.label}</span>`,
                    },
                  }
                : y,
            ),
          },
        ],
      }}
    />
  );
}

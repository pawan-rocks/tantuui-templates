"use client";
import { Chart } from "@/shared/charts/Chart";
import { tone, type Tone } from "@/shared/charts/tone";
import { Card } from "@/shared/components/Card";
import { useAnalytics } from "../AnalyticsContext";
import { longDate, progressTrend, shortDate } from "../data";

const series: { key: "completed" | "inProgress" | "pending"; name: string; tone: Tone }[] = [
  { key: "completed", name: "Completed", tone: "info600" },
  { key: "inProgress", name: "In Progress", tone: "indigo500" },
  { key: "pending", name: "Pending", tone: "success500" },
];

export function ProgressTrend() {
  const { start, end } = useAnalytics();
  const points = progressTrend(start, end);
  // About 8 x-axis labels whatever the range length
  const step = Math.max(1, Math.ceil(points.length / 8));
  return (
    <Card title="Project Progress Trend" info="Share of portfolio work that is completed, in progress or pending on each day in the selected range." className="tui-h-full">
      <Chart
        options={{
          chart: { type: "areaspline", height: 300, spacing: [8, 4, 4, 0] },
          xAxis: {
            categories: points.map((p) => shortDate(p.date)),
            tickInterval: step,
            lineColor: tone("coal200"),
            tickLength: 0,
            labels: { style: { color: tone("coal500") } },
            crosshair: { color: tone("coal300"), dashStyle: "Dash", width: 1 },
          },
          yAxis: {
            min: 0,
            max: 100,
            tickInterval: 20,
            title: { text: undefined },
            gridLineColor: tone("coal100"),
            labels: { format: "{value}", style: { color: tone("coal500") } },
          },
          legend: { align: "center", verticalAlign: "bottom", symbolRadius: 6, itemStyle: { fontWeight: "500", color: tone("coal700") } },
          tooltip: {
            shared: true,
            useHTML: true,
            backgroundColor: "#fff",
            borderColor: tone("coal200"),
            borderRadius: 8,
            shadow: { color: "rgba(0,0,0,0.08)", offsetX: 0, offsetY: 2, width: 6 },
            formatter() {
              const i = this.points?.[0]?.index ?? 0;
              const rows = (this.points ?? [])
                .map(
                  (p) =>
                    `<tr><td style="padding:2px 12px 2px 0"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color};margin-right:6px"></span>${p.series.name}</td><td style="text-align:right;font-weight:600">${p.y}%</td></tr>`,
                )
                .join("");
              return `<div style="font-size:12px"><div style="font-weight:600;margin-bottom:4px">${longDate(points[i].date)}</div><table>${rows}</table></div>`;
            },
          },
          plotOptions: {
            areaspline: {
              lineWidth: 2.5,
              marker: { enabled: false, symbol: "circle", states: { hover: { enabled: true, radius: 5, lineWidth: 2, lineColor: "#fff" } } },
            },
          },
          series: series.map((s) => {
            const c = tone(s.tone);
            return {
              type: "areaspline" as const,
              name: s.name,
              color: c,
              data: points.map((p) => p[s.key]),
              fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, `${c}33`], [1, `${c}00`]] },
            };
          }),
        }}
      />
    </Card>
  );
}

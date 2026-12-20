"use client";
import { Chart } from "./Chart";
import { tone, type Tone } from "./tone";

interface SparklineProps {
  data: number[];
  color?: Tone;
  width?: number;
  height?: number;
  /** Accessible description, e.g. "Total projects trend" */
  label: string;
}

/** Tiny area line with no axes, tooltip or legend. */
export function Sparkline({ data, color = "indigo600", width = 96, height = 36, label }: SparklineProps) {
  const c = tone(color);
  return (
    <div role="img" aria-label={label} style={{ width, height }} className="tui-shrink-0">
      <Chart
        options={{
          chart: { type: "areaspline", width, height, margin: [2, 0, 2, 0], animation: false },
          accessibility: { enabled: false },
          xAxis: { visible: false },
          yAxis: { visible: false, startOnTick: false, endOnTick: false },
          legend: { enabled: false },
          tooltip: { enabled: false },
          plotOptions: {
            areaspline: {
              lineWidth: 2,
              marker: { enabled: false },
              enableMouseTracking: false,
              fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, `${c}40`], [1, `${c}00`]] },
            },
          },
          series: [{ type: "areaspline", data, color: c }],
        }}
      />
    </div>
  );
}

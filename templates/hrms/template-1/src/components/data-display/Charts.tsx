import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Text } from "@tantuui/react";
import { SectionTitle } from "../common/SectionTitle";
import type { IconName } from "../../types";

/** Chart container card. TantuUI ships no chart components, so charts below are plain SVG. */
export function ChartPanel({
  title, description, actions, children, icon, tone, className,
}: {
  className?: string;
  title: string;
  icon?: IconName;
  tone?: 1 | 2 | 3 | 4;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`card ${className ?? ""}`}>
      <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4">
        {icon ? (
          <SectionTitle icon={icon} tone={tone} description={description}>{title}</SectionTitle>
        ) : (
          <div className="tui-flex tui-flex-col">
            <Text as="h2" size="md" weight="semibold">{title}</Text>
            {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
          </div>
        )}
        {actions}
      </div>
      <div className="tui-p-5">{children}</div>
    </section>
  );
}

const DEFAULT_W = 600;
const H = 220;
const PAD = { l: 40, r: 12, t: 12, b: 28 };

/** Measures the chart container so the SVG is drawn 1:1 in pixels and its text stays readable on narrow cards. */
function useChartWidth(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(DEFAULT_W);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = (width: number) => setW(Math.max(280, Math.round(width)));
    apply(el.clientWidth || DEFAULT_W);
    const ro = new ResizeObserver(([entry]) => apply(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function niceMax(v: number): number {
  const mag = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  return Math.ceil(v / mag / 2) * mag * 2 || 10;
}

export function LineChart({
  labels, series,
}: {
  labels: string[];
  series: { name: string; values: number[]; alt?: boolean }[];
}) {
  const [ref, W] = useChartWidth();
  const max = niceMax(Math.max(...series.flatMap((s) => s.values), 1));
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (labels.length === 1 ? innerW / 2 : (i / (labels.length - 1)) * innerW);
  const y = (v: number) => PAD.t + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  const summary = series.map((s) => `${s.name}: ${s.values.join(", ")}`).join("; ");
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line chart. ${labels.join(", ")}. ${summary}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="chart__grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
            <text className="chart__axis" x={PAD.l - 8} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        {labels.map((l, i) => (
          <text key={l} className="chart__axis" x={x(i)} y={H - 8} textAnchor="middle">{l}</text>
        ))}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
          return (
            <g key={s.name}>
              {si === 0 && <polygon className="chart__area" points={`${x(0)},${y(0)} ${pts} ${x(labels.length - 1)},${y(0)}`} />}
              <polyline className={`chart__line ${s.alt ? "chart__line--alt" : ""}`} points={pts} />
              {s.values.map((v, i) => <circle key={i} className={`chart__dot ${s.alt ? "chart__dot--alt" : ""}`} cx={x(i)} cy={y(v)} r={3.5} />)}
            </g>
          );
        })}
      </svg>
      <div className="legend">
        {series.map((s) => (
          <span key={s.name} className="legend__item">
            <span className={`legend__swatch ${s.alt ? "series-1" : "series-0"}`} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BarChart({ labels, values, name }: { labels: string[]; values: number[]; name: string }) {
  const [ref, W] = useChartWidth();
  const max = niceMax(Math.max(...values, 1));
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const slot = innerW / Math.max(labels.length, 1);
  const barW = slot * 0.5;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  const y = (v: number) => PAD.t + innerH - (v / max) * innerH;
  return (
    <div ref={ref}>
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bar chart of ${name}. ${labels.map((l, i) => `${l}: ${values[i]}`).join(", ")}`}>
      {ticks.map((t) => (
        <g key={t}>
          <line className="chart__grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
          <text className="chart__axis" x={PAD.l - 8} y={y(t) + 4} textAnchor="end">{t.toLocaleString()}</text>
        </g>
      ))}
      {labels.map((l, i) => {
        const cx = PAD.l + slot * i + slot / 2;
        const h = (values[i] / max) * innerH;
        return (
          <g key={l}>
            <rect className={`chart__bar series-${i % 4}`} x={cx - barW / 2} y={PAD.t + innerH - h} width={barW} height={h} rx={4} />
            <text className="chart__axis" x={cx} y={H - 8} textAnchor="middle">{l}</text>
          </g>
        );
      })}
    </svg>
    </div>
  );
}

export function DonutChart({ items, centerLabel }: { items: { label: string; value: number }[]; centerLabel: string }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const R = 42;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 120 120" role="img" aria-label={`Donut chart. ${items.map((i) => `${i.label}: ${i.value}`).join(", ")}`}>
        <g transform="rotate(-90 60 60)">
          {items.map((item, i) => {
            const len = (item.value / total) * C;
            const circle = (
              <circle
                key={item.label}
                className={`donut__slice series-${i % 5}`}
                cx={60}
                cy={60}
                r={R}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return circle;
          })}
        </g>
        <text className="donut__center" x={60} y={62} textAnchor="middle">{total}</text>
        <text className="donut__center-sub" x={60} y={76} textAnchor="middle">{centerLabel}</text>
      </svg>
      <ul className="legend legend--list">
        {items.map((item, i) => (
          <li key={item.label} className="legend__item">
            <span className={`legend__swatch series-${i % 5}`} />
            {item.label} <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

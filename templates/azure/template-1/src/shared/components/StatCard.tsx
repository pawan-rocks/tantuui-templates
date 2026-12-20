import type { ReactNode } from "react";
import { Text } from "@/shared/ui";
import { Icon } from "./Icon";
import { Sparkline } from "@/shared/charts/Sparkline";
import type { Tone } from "@/shared/charts/tone";

export type StatTone = "indigo" | "info" | "success" | "warning" | "orange" | "danger";

const tile: Record<StatTone, string> = {
  indigo: "tui-bg-indigo-50 tui-border-indigo-100 tui-text-indigo-600",
  info: "tui-bg-info-50 tui-border-info-100 tui-text-info-600",
  success: "tui-bg-success-50 tui-border-success-100 tui-text-success-600",
  warning: "tui-bg-warning-50 tui-border-warning-100 tui-text-warning-600",
  orange: "tui-bg-orange-50 tui-border-orange-100 tui-text-orange-600",
  danger: "tui-bg-white tui-border-danger-100 tui-text-danger-600",
};

/** "▲ +12%" in green or red. `good` decides the color; `up` the arrow. */
export function TrendBadge({ text, up = true, good = up, srText }: { text: ReactNode; up?: boolean; good?: boolean; srText?: string }) {
  return (
    <span className={`tui-inline-flex tui-items-center tui-text-xs tui-font-semibold ${good ? "tui-text-success-700" : "tui-text-danger-700"}`}>
      <Icon name={up ? "arrow_drop_up" : "arrow_drop_down"} size="lg" />
      {text}
      {srText && <span className="tui-sr-only"> {srText}</span>}
    </span>
  );
}

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: string;
  tone?: StatTone;
  /** Trend next to the value */
  trend?: { text: string; up?: boolean; good?: boolean; srText?: string };
  /** Small line under the value */
  note?: ReactNode;
  sparkline?: { data: number[]; color: Tone };
  /** Tinted background for alerts (e.g. At risk) */
  highlight?: boolean;
}

/** KPI card: round icon tile, label, value, optional trend, note and sparkline. */
export function StatCard({ label, value, icon, tone = "indigo", trend, note, sparkline, highlight }: StatCardProps) {
  return (
    <div className={`tui-flex tui-items-center tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 ${highlight ? "tui-bg-danger-50 tui-border-danger-100" : "tui-bg-white tui-border-coal-200"}`}>
      <div className={`tui-w-11 tui-h-11 tui-shrink-0 tui-rounded-full tui-border-1 tui-flex tui-items-center tui-justify-center ${tile[tone]}`}>
        <Icon name={icon} size="xl" />
      </div>
      <div className="tui-flex-1 tui-min-w-0">
        <Text as="div" size="xs" weight="medium" color="secondary" className="tui-truncate">{label}</Text>
        <div className="tui-flex tui-items-center tui-gap-2">
          <Text as="span" size="2xl" weight="semibold">{value}</Text>
          {trend && <TrendBadge {...trend} />}
        </div>
        {note && <Text as="div" size="2xs" color="secondary" className="tui-truncate">{note}</Text>}
      </div>
      {sparkline && <Sparkline data={sparkline.data} color={sparkline.color} label={`${label} trend`} />}
    </div>
  );
}

/** Responsive grid for StatCards: 1 → 2 → `cols` columns. */
export function StatGrid({ label, cols = 4, children }: { label: string; cols?: 3 | 4; children: ReactNode }) {
  return (
    <section aria-label={label} className={`tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 ${cols === 3 ? "lg:tui-grid-cols-3" : "xl:tui-grid-cols-4"} tui-gap-3`}>
      {children}
    </section>
  );
}

"use client";
import { Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { TrendBadge } from "@/shared/components/StatCard";
import { Progress } from "@/shared/components/Progress";
import { ViewAllDrawer } from "@/shared/components/ViewAllDrawer";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";
import { useAnalytics } from "../AnalyticsContext";
import { shortDate, taskCompletion, tasksByStatus } from "../data";

/** "+8%" in green or "-3%" in red, with an arrow. */
export function Delta({ value, suffix = "%", caption }: { value: number; suffix?: string; caption: string }) {
  const up = value >= 0;
  return (
    <div className="tui-text-right">
      <TrendBadge text={`${up ? "+" : ""}${value}${suffix}`} up={up} />
      <Text as="div" size="xs" color="secondary">{caption}</Text>
    </div>
  );
}

export function DailyTasksChart({ height = 260 }: { height?: number }) {
  const { start, end } = useAnalytics();
  const { daily } = taskCompletion(start, end);
  return (
    <Chart
      options={{
        chart: { type: "column", height },
        xAxis: {
          categories: daily.map((d) => shortDate(d.date)),
          tickInterval: Math.max(1, Math.ceil(daily.length / 8)),
          tickLength: 0,
          lineColor: tone("coal200"),
          labels: { style: { color: tone("coal500") } },
        },
        yAxis: { min: 0, title: { text: undefined }, gridLineColor: tone("coal100"), labels: { style: { color: tone("coal500") } } },
        legend: { align: "center", verticalAlign: "bottom", symbolRadius: 6, itemStyle: { fontWeight: "500", color: tone("coal700") } },
        tooltip: { shared: true },
        plotOptions: { column: { borderRadius: 3, groupPadding: 0.15, pointPadding: 0.05, borderWidth: 0 } },
        series: [
          { type: "column", name: "Created", data: daily.map((d) => d.created), color: tone("coal300") },
          { type: "column", name: "Completed", data: daily.map((d) => d.completed), color: tone("info600") },
        ],
      }}
    />
  );
}

function TasksByStatus() {
  const total = tasksByStatus.reduce((n, s) => n + s.count, 0);
  return (
    <ul className="tui-flex tui-flex-col tui-gap-3">
      {tasksByStatus.map((s) => {
        const pct = total ? Math.round((s.count / total) * 100) : 0;
        return (
          <li key={s.label} className="tui-flex tui-flex-col tui-gap-1">
            <div className="tui-flex tui-justify-between">
              <Text size="sm">{s.label}</Text>
              <Text size="sm" weight="semibold">{s.count} ({pct}%)</Text>
            </div>
            <Progress value={pct} label={`${s.label} tasks`} barClassName="tui-bg-info-600" trackClassName="tui-bg-coal-100" />
          </li>
        );
      })}
    </ul>
  );
}

export function TaskCompletion() {
  const { start, end } = useAnalytics();
  const t = taskCompletion(start, end);
  const pct = t.total ? Math.round((t.completed / t.total) * 100) : 0;
  return (
    <Card
      title="Task Completion"
      info="Tasks completed out of tasks created in the selected range, compared with the same-length period before it."
      className="tui-h-full tui-flex tui-flex-col"
      action={
        <ViewAllDrawer title="Task Completion" subtitle={`${t.completed} of ${t.total} tasks completed`} label="View all" arrow>
          <div className="tui-flex tui-flex-col tui-gap-6">
            <section className="tui-flex tui-flex-col tui-gap-2">
              <Text as="h3" size="sm" weight="semibold">Per day</Text>
              <DailyTasksChart height={240} />
            </section>
            <section className="tui-flex tui-flex-col tui-gap-3">
              <Text as="h3" size="sm" weight="semibold">Board status today</Text>
              <TasksByStatus />
            </section>
          </div>
        </ViewAllDrawer>
      }
    >
      {/* Figures at the top, bar pinned to the bottom of the stretched card */}
      <div className="tui-flex-1 tui-flex tui-flex-col tui-gap-6">
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-4">
        <div>
          <div className="tui-flex tui-items-baseline tui-gap-1">
            <Text as="span" size="3xl" weight="bold">{t.completed}</Text>
            <Text as="span" size="lg" color="secondary">/ {t.total}</Text>
          </div>
          <Text as="div" size="sm" color="secondary">Tasks completed</Text>
        </div>
        <Delta value={t.change} caption={`vs. previous ${t.days} days`} />
      </div>
      <Progress value={pct} label="Tasks completed" barClassName="tui-bg-info-600" trackClassName="tui-bg-coal-100" heightClassName="tui-h-2" />
      </div>
    </Card>
  );
}

/** Tasks tab */
export function TasksTab() {
  return (
    <div className="tui-grid tui-grid-cols-1 xl:tui-grid-cols-3 tui-gap-4">
      <TaskCompletion />
      <div className="xl:tui-col-span-2">
        <Card title="Tasks per Day" info="Tasks created and completed each day in the selected range." className="tui-h-full">
          <DailyTasksChart />
        </Card>
      </div>
      <div className="xl:tui-col-span-3">
        <Card title="Tasks by Board Status" info="Current count of tasks in each column of the task board.">
          <TasksByStatus />
        </Card>
      </div>
    </div>
  );
}

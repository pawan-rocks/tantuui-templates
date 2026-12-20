"use client";
import { ListGroup, ListItem, Tag, Text, type TableColumn } from "@/shared/ui";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { Card } from "@/shared/components/Card";
import { Avatar } from "@/shared/components/Avatar";
import { Progress } from "@/shared/components/Progress";
import { ViewAllDrawer } from "@/shared/components/ViewAllDrawer";
import { Chart } from "@/shared/charts/Chart";
import { tone } from "@/shared/charts/tone";
import { useAnalytics } from "../AnalyticsContext";
import { dailyUtilization, resources, shortDate, teamUtilization, utilizationState } from "../data";
import { Delta } from "./TaskAnalytics";

type Resource = (typeof resources)[number];

function MemberList() {
  return (
    <ListGroup size="sm" bordered={false} rounded={false} separators={false}>
      {resources.map((r) => (
        <ListItem key={r.initials} size="sm" divider={false} style={{ paddingInline: 0, gap: "var(--tui-spacing-3)" }}>
          <Avatar initials={r.initials} label={r.name} size="md" />
          <div className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col tui-gap-1">
            <div className="tui-flex tui-justify-between tui-gap-2">
              <Text size="sm" weight="medium" className="tui-truncate">{r.name}</Text>
              <Text size="sm" weight="semibold">{r.utilization}%</Text>
            </div>
            <Progress
              value={Math.min(100, r.utilization)}
              label={`${r.name} utilization`}
              barClassName={r.utilization > 100 ? "tui-bg-danger-500" : "tui-bg-indigo-500"}
              trackClassName="tui-bg-coal-100"
            />
          </div>
        </ListItem>
      ))}
    </ListGroup>
  );
}

function UtilizationTrend() {
  const { start, end } = useAnalytics();
  const days = dailyUtilization(start, end);
  const c = tone("indigo500");
  return (
    <Chart
      options={{
        chart: { type: "areaspline", height: 260 },
        xAxis: {
          categories: days.map((d) => shortDate(d.date)),
          tickInterval: Math.max(1, Math.ceil(days.length / 8)),
          tickLength: 0,
          lineColor: tone("coal200"),
          labels: { style: { color: tone("coal500") } },
        },
        yAxis: { min: 60, max: 100, title: { text: undefined }, gridLineColor: tone("coal100"), labels: { format: "{value}%", style: { color: tone("coal500") } } },
        legend: { enabled: false },
        tooltip: { valueSuffix: "%" },
        plotOptions: { areaspline: { lineWidth: 2.5, marker: { enabled: false } } },
        series: [
          {
            type: "areaspline",
            name: "Avg. utilization",
            data: days.map((d) => d.value),
            color: c,
            fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, `${c}33`], [1, `${c}00`]] },
          },
        ],
      }}
    />
  );
}

export function TeamUtilization() {
  const { start, end } = useAnalytics();
  const u = teamUtilization(start, end);
  return (
    <Card
      title="Team Utilization"
      info="Average share of team capacity booked on project work in the selected range."
      className="tui-h-full tui-flex tui-flex-col"
      action={
        <ViewAllDrawer title="Team Utilization" subtitle="Allocated hours as a share of a 40-hour week" label="View all" arrow>
          <MemberList />
        </ViewAllDrawer>
      }
    >
      <div className="tui-flex-1 tui-flex tui-flex-col tui-gap-6">
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-4">
        <div>
          <Text as="div" size="3xl" weight="bold">{u.value}%</Text>
          <Text as="div" size="sm" color="secondary">Avg. utilization</Text>
        </div>
        <Delta value={u.change} suffix=" pts" caption={`vs. previous ${u.days} days`} />
      </div>
      <Progress value={u.value} label="Average team utilization" barClassName="tui-bg-indigo-500" trackClassName="tui-bg-coal-100" heightClassName="tui-h-2" />
      </div>
    </Card>
  );
}

/** Team tab */
export function TeamTab() {
  return (
    <div className="tui-grid tui-grid-cols-1 xl:tui-grid-cols-3 tui-gap-4">
      <TeamUtilization />
      <div className="xl:tui-col-span-2">
        <Card title="Utilization Trend" info="Average team utilization on each day in the selected range." className="tui-h-full">
          <UtilizationTrend />
        </Card>
      </div>
      <div className="xl:tui-col-span-3">
        <Card title="Utilization by Member" info="Allocated hours as a share of a 40-hour week.">
          <MemberList />
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Resource utilization tab */

const resourceColumns: TableColumn<Resource>[] = [
  {
    key: "name",
    title: "Member",
    minWidth: "200px",
    render: (_, r) => (
      <span className="tui-flex tui-items-center tui-gap-2">
        <Avatar initials={r.initials} label={r.name} size="md" />
        <span className="tui-min-w-0">
          <Text as="div" size="sm" weight="medium">{r.name}</Text>
          <Text as="div" size="2xs" color="secondary">{r.role}</Text>
        </span>
      </span>
    ),
  },
  { key: "activeProjects", title: "Active projects", dataIndex: "activeProjects", align: "center" },
  { key: "allocated", title: "Allocated", align: "right", render: (_, r) => <Text size="sm">{r.allocated} h</Text> },
  { key: "capacity", title: "Capacity", align: "right", render: (_, r) => <Text size="sm">{r.capacity} h</Text> },
  {
    key: "utilization",
    title: "Utilization",
    minWidth: "160px",
    render: (_, r) => (
      <span className="tui-flex tui-items-center tui-gap-2">
        <Text size="xs" weight="semibold" className="tui-w-10 tui-shrink-0">{r.utilization}%</Text>
        <Progress
          value={Math.min(100, r.utilization)}
          label={`${r.name} utilization`}
          barClassName={r.utilization > 100 ? "tui-bg-danger-500" : "tui-bg-indigo-500"}
          trackClassName="tui-bg-coal-100"
        />
      </span>
    ),
  },
  {
    key: "state",
    title: "Status",
    render: (_, r) => {
      const s = utilizationState(r.utilization);
      return <Tag label={s.label} intent={s.intent} size="sm" />;
    },
  },
];

export function ResourcesTab() {
  const over = resources.filter((r) => r.utilization > 100).length;
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <Card title="Allocated vs. Capacity" info="Weekly hours booked on active projects (4 h per project) against a 40-hour capacity.">
        <Chart
          options={{
            chart: { type: "bar", height: 60 + resources.length * 44 },
            xAxis: { categories: resources.map((r) => r.name), lineColor: tone("coal200"), labels: { style: { color: tone("coal700") } } },
            yAxis: {
              min: 0,
              title: { text: "Hours per week", style: { color: tone("coal500") } },
              gridLineColor: tone("coal100"),
              plotLines: [{ value: 40, color: tone("danger500"), dashStyle: "Dash", width: 1.5, zIndex: 5, label: { text: "Capacity", style: { color: tone("danger600") } } }],
            },
            legend: { align: "center", verticalAlign: "bottom", symbolRadius: 6, itemStyle: { fontWeight: "500", color: tone("coal700") } },
            tooltip: { shared: true, valueSuffix: " h" },
            plotOptions: { bar: { borderRadius: 3, borderWidth: 0, groupPadding: 0.12 } },
            series: [
              { type: "bar", name: "Allocated", data: resources.map((r) => ({ y: r.allocated, color: r.allocated > r.capacity ? tone("danger500") : tone("indigo500") })), color: tone("indigo500") },
              { type: "bar", name: "Capacity", data: resources.map((r) => r.capacity), color: tone("coal200") },
            ],
          }}
        />
      </Card>
      <Card title="Resource Allocation" info="Over capacity means more than 40 allocated hours a week." action={over ? <Tag label={`${over} over capacity`} intent="danger" size="sm" /> : undefined}>
        <ResponsiveTable
          columns={resourceColumns}
          dataSource={resources}
          rowKey="initials"
          size="sm"
          noun="members"
          renderCard={(r) => {
            const state = utilizationState(r.utilization);
            return (
              <>
                <div className="tui-flex tui-items-start tui-justify-between tui-gap-3">
                  <span className="tui-flex tui-items-center tui-gap-2 tui-min-w-0">
                    <Avatar initials={r.initials} label={r.name} size="md" />
                    <span className="tui-min-w-0">
                      <Text as="div" size="sm" weight="semibold" className="tui-truncate">{r.name}</Text>
                      <Text as="div" size="2xs" color="secondary">{r.role}</Text>
                    </span>
                  </span>
                  <Tag label={state.label} intent={state.intent} size="sm" />
                </div>
                <span className="tui-flex tui-items-center tui-gap-2">
                  <Text as="span" size="xs" weight="semibold" className="tui-w-10 tui-shrink-0">{r.utilization}%</Text>
                  <Progress
                    value={Math.min(100, r.utilization)}
                    label={`${r.name} utilization`}
                    barClassName={r.utilization > 100 ? "tui-bg-danger-500" : "tui-bg-indigo-500"}
                    trackClassName="tui-bg-coal-100"
                  />
                </span>
                <dl className="tui-grid tui-grid-cols-3 tui-gap-3">
                  <div><dt><Text size="2xs" color="secondary">Projects</Text></dt><dd><Text size="sm">{r.activeProjects}</Text></dd></div>
                  <div><dt><Text size="2xs" color="secondary">Allocated</Text></dt><dd><Text size="sm">{r.allocated} h</Text></dd></div>
                  <div><dt><Text size="2xs" color="secondary">Capacity</Text></dt><dd><Text size="sm">{r.capacity} h</Text></dd></div>
                </dl>
              </>
            );
          }}
        />
      </Card>
    </div>
  );
}

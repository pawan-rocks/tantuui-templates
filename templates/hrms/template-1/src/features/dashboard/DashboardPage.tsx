import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Pill, Text } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { SectionTitle } from "../../components/common/SectionTitle";
import { StatCard } from "../../components/common/StatCard";
import { EmployeeAvatar } from "../../components/common/People";
import { EmptyState } from "../../components/common/States";
import { ChartPanel, DonutChart, LineChart } from "../../components/data-display/Charts";
import { Icon } from "../../components/common/Icon";
import { activities, attendanceByDate, currentUser, dashboard, TODAY } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { upcomingEvents } from "../../lib/derived";
import { formatDateTime, formatShortDate, fullName } from "../../lib/format";
import type { DashboardRange } from "../../types";

const RANGES: { value: DashboardRange; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function DashboardPage() {
  const { employees, approvals, decideApproval, getEmployee } = useDemoData();
  const navigate = useNavigate();
  const [range, setRange] = useState<DashboardRange>("7d");

  const today = attendanceByDate[TODAY] ?? [];
  const present = today.filter((r) => r.status === "Present" || r.status === "Late").length;
  const onLeave = today.filter((r) => r.status === "On leave").length;
  const trend = dashboard.attendanceTrend[range];
  const upcoming = useMemo(() => upcomingEvents(employees, 30).slice(0, 5), [employees]);

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title={`${greeting()}, ${currentUser.name.split(" ")[0]}`}
        description="Here's what's happening across your organization."
        actions={
          <>
            <Select inline value={range} onChange={(e) => setRange(e.target.value as DashboardRange)} aria-label="Date range" size="md" variant="outline">
              {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </Select>
            <Button intent="primary" leadingIcon={<Icon name="plus" size={16} />} onClick={() => navigate("/employees/new")}>Add employee</Button>
          </>
        }
      />

      <div className="tui-grid tui-gap-4 tui-grid-cols-2 xl:tui-grid-cols-4">
        <StatCard label="Employees" value={employees.length} hint="Across all departments" icon="people" to="/employees" />
        <StatCard label="Present today" value={present} hint={`${today.length} expected`} icon="attendance" tone="success" to="/attendance" />
        <StatCard label="On leave" value={onLeave} hint="Today" icon="leave" tone="warning" to="/leave/requests" />
        <StatCard label="Open positions" value={dashboard.kpis.openPositions} hint="Hiring now" icon="recruitment" tone="info" to="/recruitment/jobs" />
      </div>

      <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-3">
        <ChartPanel className="md:tui-col-span-2" icon="attendance" tone={1} title="Attendance overview" description={RANGES.find((r) => r.value === range)?.label}>
          <LineChart
            labels={trend.labels}
            series={[{ name: "Present", values: trend.present }, { name: "Absent", values: trend.absent, alt: true }]}
          />
        </ChartPanel>
        <ChartPanel icon="leave" tone={2} title="Leave overview" description="Days by leave type this year">
          <DonutChart items={dashboard.leaveDistribution} centerLabel="days" />
        </ChartPanel>
      </div>

      <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-3">
        <section className="card">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><SectionTitle icon="clock" tone={3} description="Latest updates in your workspace">Recent activity</SectionTitle></div>
          <div className="list">
            {activities.map((a) => (
              <Link key={a.id} to={a.to ?? "/dashboard"} className="list__item list__item--link">
                <div className="list__main">
                  <Text as="span" size="sm">{a.text}</Text>
                  <Text as="span" size="xs" color="secondary">{formatDateTime(a.time)}</Text>
                </div>
                <Icon name="chevronRight" size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4">
            <SectionTitle icon="check" tone={4} description="Waiting for your decision">Pending approvals</SectionTitle>
            <Text as="span" size="sm" color="secondary">{approvals.length}</Text>
          </div>
          {approvals.length === 0 ? (
            <EmptyState title="Nothing to approve" description="You're all caught up." icon="check" />
          ) : (
            <div className="list">
              {approvals.map((a) => {
                const e = getEmployee(a.employeeId);
                return (
                  <div key={a.id} className="list__item list__item--wrap">
                    <EmployeeAvatar name={e ? fullName(e) : a.employeeId} />
                    <div className="list__main">
                      <Text as="span" size="sm" weight="medium">{e ? fullName(e) : a.employeeId}</Text>
                      <Text as="span" size="xs" color="secondary">{a.summary}</Text>
                    </div>
                    <div className="list__actions">
                        <Button size="sm" variant="outline" intent="danger" iconOnly aria-label={`Reject: ${a.summary}`} title="Reject" onClick={() => decideApproval(a.id, "Rejected")}><Icon name="close" size={16} /></Button>
                        <Button size="sm" intent="success" iconOnly aria-label={`Approve: ${a.summary}`} title="Approve" onClick={() => decideApproval(a.id, "Approved")}><Icon name="check" size={16} /></Button>
                      </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <section className="card md:tui-col-span-2 xl:tui-col-span-1">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4">
            <SectionTitle icon="calendar" tone={1} description="Next 30 days">Birthdays and anniversaries</SectionTitle>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState title="Nothing coming up" icon="calendar" />
          ) : (
            <div className="list">
              {upcoming.map((u) => (
                <Link key={`${u.employee.id}-${u.kind}`} to={`/employees/${u.employee.id}`} className="list__item list__item--link">
                  <EmployeeAvatar name={fullName(u.employee)} />
                  <div className="list__main">
                    <Text as="span" size="sm" weight="medium">{fullName(u.employee)}</Text>
                    <Text as="span" size="xs" color="secondary">{u.employee.designation}{u.detail ? ` · ${u.detail}` : ""}</Text>
                  </div>
                  <div className="list__aside">
                    <Text as="span" size="sm" color="secondary">{formatShortDate(u.date)}</Text>
                    <Pill label={u.kind} variant="subtle" size="sm" intent={u.kind === "Birthday" ? "primary" : "tertiary"} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

    </div>
  );
}

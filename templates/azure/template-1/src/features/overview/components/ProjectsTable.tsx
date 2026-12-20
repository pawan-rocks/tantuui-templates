"use client";
import Link from "next/link";
import { useState } from "react";
import { Dropdown, Tag, Text, type TableColumn } from "@/shared/ui";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { Card } from "@/shared/components/Card";
import { Icon } from "@/shared/components/Icon";
import { DayLabel } from "@/shared/components/DayLabel";
import { Progress } from "@/shared/components/Progress";
import { AvatarStack } from "@/shared/components/AvatarStack";
import { projectsHref, teamHref } from "@/shared/utils/links";
import { overviewProjects, priorityStyle } from "@/features/overview/data";

type Row = (typeof overviewProjects)[number];

// Shared by the table (md and up) and the card list (mobile)
function PriorityBadge({ priority }: { priority: Row["priority"] }) {
  const p = priorityStyle[priority];
  return <Tag label={priority} intent={p.intent} variant="filled" size="md" leadingIcon={<Icon name={p.icon} size="lg"/>} />;
}

function ProjectName({ name }: { name: string }) {
  return <Link href={projectsHref({ q: name })} className="tui-text-coal-900 hover:tui-underline">{name}</Link>;
}
function HoursUsed({ row }: { row: Row }) {
  return (
    <div className="tui-flex tui-flex-col tui-gap-1 tui-items-start">
      <Text size="sm">{row.hoursDone}/{row.hoursTotal} Hrs</Text>
      <Progress value={Math.round((row.hoursDone / row.hoursTotal) * 100)} label={`${row.name} hours used`} />
    </div>
  );
}

const columns: TableColumn<Row>[] = [
  { key: "name", title: "Name", minWidth: "160px", render: (_, r) => <ProjectName name={r.name} /> },
  { key: "team", title: "Team", align: "center", render: (_, r) => <AvatarStack initials={r.team} size="sm" hrefFor={teamHref} /> },
  {
    key: "hours",
    title: "Hours",
    align: "center",
    minWidth: "120px",
    render: (_, r) => <HoursUsed row={r} />,
  },
  { key: "deadline", title: "Deadline", align: "center", minWidth: "110px", render: (_, r) => <DayLabel offset={r.deadline} format="long" /> },
  {
    key: "priority",
    title: "Priority",
    align: "center",
    render: (_, r) => <PriorityBadge priority={r.priority} />,
  },
];

const ranges = [
  { value: "week", label: "This Week" },
  { value: "last-week", label: "Last Week" },
  { value: "last-month", label: "Last Month" },
];
export function ProjectsTable() {
  const [range, setRange] = useState("week");
  return (
    <Card
      title="Projects"
      className="tui-h-full tui-rounded-2xl"
      action={
        <div className="tui-w-44">
          <Dropdown
            aria-label="Projects range"
            size="sm"
            variant="outline"
            value={range}
            options={ranges}
            onChange={(v) => v && setRange(v)}
          />
        </div>
      }
    >
      <ResponsiveTable
        columns={columns}
        dataSource={overviewProjects}
        rowKey="name"
        bordered
        noun="projects"
        renderCard={(r) => (
          <>
            <div className="tui-flex tui-items-start tui-justify-between tui-gap-3">
              <Text as="div" size="sm" weight="semibold" className="tui-min-w-0"><ProjectName name={r.name} /></Text>
              <PriorityBadge priority={r.priority} />
            </div>
            <HoursUsed row={r} />
            <dl className="tui-flex tui-items-center tui-justify-between tui-gap-3">
              <div>
                <dt><Text size="2xs" color="secondary">Team</Text></dt>
                <dd><AvatarStack initials={r.team} size="sm" hrefFor={teamHref} /></dd>
              </div>
              <div className="tui-text-right">
                <dt><Text size="2xs" color="secondary">Deadline</Text></dt>
                <dd><Text size="sm"><DayLabel offset={r.deadline} format="long" /></Text></dd>
              </div>
            </dl>
          </>
        )}
      />
    </Card>
  );
}

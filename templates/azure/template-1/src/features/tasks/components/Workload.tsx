"use client";
import { useState } from "react";
import { Dropdown, ListGroup, ListItem, Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { CapacityDonut } from "@/features/tasks/components/CapacityDonut";
import { workload } from "@/features/tasks/data";
import { Avatar } from "@/shared/components/Avatar";
const ranges = [
  { value: "week", label: "This Week" },
  { value: "last-week", label: "Last Week" },
  { value: "month", label: "This Month" },
];
const utilized = 65;
export function Workload() {
  const [range, setRange] = useState("week");
  return (
    <Card
      title="Team Workload"
      action={
        <div className="tui-w-32">
          <Dropdown
            aria-label="Workload range"
            size="xs"
            value={range}
            options={ranges}
            onChange={(v) => v && setRange(v)}
          />
        </div>
      }
    >
      <div className="tui-flex tui-items-center tui-gap-3 tui-w-full">
        <ListGroup size="sm" bordered={false} rounded={false} separators={false} className="tui-min-w-0" style={{ flex: "0 0 70%", maxWidth: "60%" }}>
          {workload.map((w) => (
            // Children (not title/rightSection) so the bar can flex to the available width
            <ListItem key={w.name} size="sm" divider={false} style={{ paddingInline: 0, gap: "var(--tui-spacing-2)" }}>
              <Avatar initials={w.initials} label={w.name} />
              <Text as="span" size="xs" weight="medium" className="tui-w-20 tui-shrink-0 tui-truncate">
                {w.name}
              </Text>
              <span
                role="progressbar"
                aria-label={`${w.name} workload`}
                aria-valuenow={w.pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="tui-flex-1 tui-min-w-0 tui-h-1_5 tui-rounded-full tui-bg-indigo-100 tui-overflow-hidden"
              >
                <span className="tui-block tui-h-full tui-rounded-full tui-bg-indigo-600" style={{ width: `${w.pct}%` }} />
              </span>
              <Text as="span" size="2xs" weight="semibold" className="tui-w-8 tui-shrink-0 tui-text-right">
                {w.pct}%
              </Text>
            </ListItem>
          ))}
        </ListGroup>
        {/* Capacity chart on the right, legend underneath */}
        <div className="tui-flex tui-flex-col tui-items-center tui-gap-2 tui-min-w-0" style={{ flex: "1 1 0", minWidth: 0 }}>
          <CapacityDonut utilized={utilized} size={96} />
          <ul className="tui-flex tui-flex-col tui-gap-1">
            <li className="tui-flex tui-items-center tui-gap-2">
              <span className="tui-w-2 tui-h-2 tui-rounded-full tui-bg-indigo-100" />
              <Text size="2xs">Available {100 - utilized}%</Text>
            </li>
            <li className="tui-flex tui-items-center tui-gap-2">
              <span className="tui-w-2 tui-h-2 tui-rounded-full tui-bg-indigo-600" />
              <Text size="2xs">Utilized {utilized}%</Text>
            </li>
          </ul>
        </div>
      </div>
    </Card>
  );
}

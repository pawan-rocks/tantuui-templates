"use client";
import Link from "next/link";
import { useState } from "react";
import { Dropdown, Tag, Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { Icon } from "@/shared/components/Icon";
import { teamHref } from "@/shared/utils/links";
import { avatarTone } from "@/shared/utils/avatarTone";
import { clockIns, type Department } from "@/features/overview/data";

const departments = [
  { value: "all", label: "All Departments" },
  { value: "Design", label: "Design" },
  { value: "Engineering", label: "Engineering" },
  { value: "Management", label: "Management" },
];

export function ClockInOut() {
  const [dept, setDept] = useState<"all" | Department>("all");
  const people = dept === "all" ? clockIns : clockIns.filter((p) => p.department === dept);
  return (
    <Card
      title="Clock-In/Out"
      className="tui-h-full tui-rounded-2xl"
      action={
        <div className="tui-w-44">
          <Dropdown aria-label="Department" size="sm" variant="outline" value={dept} options={departments} onChange={(v) => v && setDept(v as typeof dept)} />
        </div>
      }
    >
      <ul className="tui-flex tui-flex-col tui-gap-3 tui-overflow-y-auto" style={{ maxHeight: "18rem" }}>
        {people.map((p) => (
          <li key={p.name} className="tui-flex tui-items-center tui-gap-3 tui-p-3 tui-rounded-xl tui-border-1 tui-border-coal-200">
            <span className={`tui-w-10 tui-h-10 tui-shrink-0 tui-rounded-full ${avatarTone(p.name.split(" ").map((w) => w[0]).join(""))} tui-flex tui-items-center tui-justify-center tui-text-sm tui-font-semibold`} aria-hidden="true">
              {p.name[0]}
            </span>
            <div className="tui-flex-1 tui-min-w-0">
              <Text as="div" size="sm" weight="semibold" className="tui-truncate"><Link href={teamHref(p.name)} className="tui-text-coal-900 hover:tui-underline">{p.name}</Link></Text>
              <Text as="div" size="xs" color="secondary" className="tui-truncate">{p.role}</Text>
            </div>
            <Icon name="schedule" size="sm" className="tui-text-coal-500" />
            <Tag label={p.time} intent="white" variant="outlined" size="md" leadingIcon={<span className="tui-w-1_5 tui-h-1_5 tui-rounded-full tui-bg-coal-800" aria-hidden="true" />} />
          </li>
        ))}
        {people.length === 0 && (
          <li>
            <Text size="sm" color="secondary">No one has clocked in yet.</Text>
          </li>
        )}
      </ul>
    </Card>
  );
}

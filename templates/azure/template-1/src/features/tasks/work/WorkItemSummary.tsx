"use client";
import type { ReactNode } from "react";
import { Pill, Tag, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { formatDayLong } from "@/shared/utils/day";
import { assigneeName, detailsLabel, priorityOptions, workItemTypes, workStatuses, type WorkItem } from "./data";

/** Read-only summary of a work item: the "view" step of the drawer, before Edit. */
export function WorkItemSummary({ item }: { item: WorkItem }) {
  const t = workItemTypes[item.type];
  const day = (iso?: string) => (iso ? formatDayLong(iso) : "—");
  return (
    <div className="tui-flex tui-flex-col tui-gap-5">
      <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-2">
        <span className="tui-inline-flex tui-items-center tui-gap-1" style={{ color: t.color }}>
          <Icon name={t.icon} size="md" />
          <Text as="span" size="sm" weight="semibold">{t.label}</Text>
        </span>
        <Pill size="sm" variant="subtle" intent={workStatuses[item.status].intent} label={workStatuses[item.status].label} />
        <Pill size="sm" variant="outlined" intent="secondary" label={`Priority ${item.priority}`} />
        {item.severity && <Pill size="sm" variant="outlined" intent="danger" label={`Severity ${item.severity}`} />}
      </div>

      <dl className="tui-grid tui-gap-x-4 tui-gap-y-3 tui-m-0" style={{ gridTemplateColumns: "auto minmax(0, 1fr)" }}>
        <Field label="Assigned to">
          <span className="tui-inline-flex tui-items-center tui-gap-2"><Avatar initials={item.assignee} label={assigneeName(item.assignee)} />{assigneeName(item.assignee)}</span>
        </Field>
        <Field label="Priority">{priorityOptions.find((p) => p.value === String(item.priority))?.label ?? item.priority}</Field>
        <Field label="Area">{item.area}</Field>
        <Field label="Iteration">{item.iteration}</Field>
        <Field label="Created">{day(item.created)}</Field>
        <Field label="Start / Target">{day(item.start)} → {day(item.target)}</Field>
        <Field label="Completed">{day(item.completed)}</Field>
        <Field label="Hours">{item.hours} h done · {item.remaining} h left · {item.originalEstimate} h estimate</Field>
      </dl>

      <Block title="Description">{item.description || <Muted>No description.</Muted>}</Block>
      <Block title={detailsLabel(item.type)}>{item.details || <Muted>Nothing added.</Muted>}</Block>
      {item.tags.length > 0 && (
        <Block title="Tags">
          <span className="tui-flex tui-flex-wrap tui-gap-2">{item.tags.map((tag) => <Tag key={tag} label={tag} intent="secondary" size="sm" />)}</span>
        </Block>
      )}
    </div>
  );
}

const Muted = ({ children }: { children: ReactNode }) => <Text as="span" size="sm" color="secondary">{children}</Text>;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="tui-flex tui-flex-col tui-gap-1">
      <Text as="h3" size="xs" weight="semibold" color="secondary" className="tui-uppercase">{title}</Text>
      <Text as="div" size="sm" className="tui-whitespace-pre-wrap tui-break-words">{children}</Text>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt><Text as="span" size="xs" color="secondary">{label}</Text></dt>
      <dd className="tui-m-0 tui-min-w-0"><Text as="span" size="sm">{children}</Text></dd>
    </>
  );
}

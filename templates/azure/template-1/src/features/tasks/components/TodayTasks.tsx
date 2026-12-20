"use client";
import { useState } from "react";
import { Checkbox, Tag, Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { ViewAllDrawer } from "@/shared/components/ViewAllDrawer";
import { todayTasks } from "@/features/tasks/data";

const PREVIEW = 4;

export function TodayTasks() {
  // One state for the card and the drawer, so ticking a task in either updates both
  const [done, setDone] = useState<Record<string, boolean>>(
    Object.fromEntries(todayTasks.map((t) => [t.id, t.done])),
  );
  const row = (t: (typeof todayTasks)[number], idPrefix: string) => (
    <div key={t.id} className="tui-flex tui-items-center tui-justify-between tui-gap-3 tui-py-1">
      <div className="tui-flex tui-items-center tui-gap-2">
        <Checkbox
          id={`${idPrefix}-${t.id}`}
          checked={done[t.id]}
          size="xs"
          onChange={(e) => setDone((d) => ({ ...d, [t.id]: e.target.checked }))}
          aria-label={t.title}
          intent="indigo"
        />
        <Text size="xs">{t.title}</Text>
      </div>
      <div className="tui-flex tui-items-center tui-gap-2">
        <Tag label={t.tag} intent={t.intent} size="xs" />
        <Text size="2xs" color="secondary">{t.time}</Text>
      </div>
    </div>
  );
  const doneCount = todayTasks.filter((t) => done[t.id]).length;
  return (
    <Card
      title="Today's Tasks"
      action={
        <ViewAllDrawer title="Today's Tasks" subtitle={`${doneCount} of ${todayTasks.length} done`}>
          {todayTasks.map((t) => row(t, "drawer"))}
        </ViewAllDrawer>
      }
    >
      {todayTasks.slice(0, PREVIEW).map((t) => row(t, "card"))}
    </Card>
  );
}

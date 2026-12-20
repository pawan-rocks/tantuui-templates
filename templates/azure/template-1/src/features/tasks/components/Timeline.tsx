import { Card } from "@/shared/components/Card";
import { ViewAllDrawer } from "@/shared/components/ViewAllDrawer";
import { TimelineStepper } from "@/features/tasks/components/TimelineStepper";
import { timeline } from "@/features/tasks/data";
import { Avatar } from "@/shared/components/Avatar";

const PREVIEW = 4;

function TimelineList({ items }: { items: typeof timeline }) {
  return (
    <TimelineStepper
      aria-label="Recent activity"
      items={items.map((e) => ({
        id: `${e.time}-${e.who}`,
        icon: e.icon,
        tone: e.tone,
        time: e.time,
        prefix: <Avatar initials={e.initials} size="sm" label={e.who} />,
        content: (
          <>
            <strong>{e.who}</strong> {e.text}
          </>
        ),
        meta: e.ago,
      }))}
    />
  );
}

export function Timeline() {
  return (
    <Card
      title="Task Timeline (Recent Activity)"
      action={
        <ViewAllDrawer title="Task Timeline" subtitle="All recent activity">
          <TimelineList items={timeline} />
        </ViewAllDrawer>
      }
    >
      <TimelineList items={timeline.slice(0, PREVIEW)} />
    </Card>
  );
}

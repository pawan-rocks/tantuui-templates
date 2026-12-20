import { Pill, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { DayLabel } from "@/shared/components/DayLabel";
import { Card } from "@/shared/components/Card";
import { ViewAllDrawer } from "@/shared/components/ViewAllDrawer";
import { upcoming, type Priority } from "@/features/tasks/data";

const intent = { High: "danger", Medium: "warning", Low: "info" } as const satisfies Record<Priority, string>;
const PREVIEW = 3;

function UpcomingRow({ u }: { u: (typeof upcoming)[number] }) {
  return (
    <div className="tui-flex tui-items-center tui-gap-3 tui-py-1">
      <Icon name="event" size="sm" className="tui-text-indigo-600" />
      <Text size="xs" color="secondary" className="tui-w-14"><DayLabel offset={u.offset} /></Text>
      <Text size="xs" weight="medium" className="tui-flex-1">{u.title}</Text>
      <Pill label={u.priority} intent={intent[u.priority]} variant="subtle" size="xs" />
    </div>
  );
}

export function Upcoming() {
  return (
    <Card
      title="Upcoming"
      action={
        <ViewAllDrawer title="Upcoming" subtitle={`${upcoming.length} scheduled`}>
          {upcoming.map((u) => <UpcomingRow key={u.title} u={u} />)}
        </ViewAllDrawer>
      }
    >
      {upcoming.slice(0, PREVIEW).map((u) => <UpcomingRow key={u.title} u={u} />)}
    </Card>
  );
}

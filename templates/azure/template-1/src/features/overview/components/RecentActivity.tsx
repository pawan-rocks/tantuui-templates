import Link from "next/link";
import { Pill, Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { projectsHref } from "@/shared/utils/links";
import { AvatarStack } from "@/shared/components/AvatarStack";
import { activityPeople, activityStatusStyle, recentActivity } from "@/features/overview/data";

export function RecentActivity() {
  return (
    <Card
      title="Recent Activity"
      className="tui-h-full tui-rounded-2xl"
      action={<AvatarStack initials={activityPeople.initials} more={activityPeople.more} />}
    >
      <ul className="tui-flex tui-flex-col tui-gap-3">
        {recentActivity.map((a) => {
          const s = activityStatusStyle[a.status];
          return (
            <li key={a.title} className="tui-flex tui-items-center tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200">
              <span className={`tui-w-2 tui-h-2 tui-rounded-full tui-shrink-0 ${s.dot}`} aria-hidden="true" />
              <div className="tui-flex-1 tui-min-w-0">
                <Text as="div" size="sm" weight="semibold" className="tui-truncate"><Link href={projectsHref({ q: a.title })} className="tui-text-coal-900 hover:tui-underline">{a.title}</Link></Text>
                <Text as="div" size="xs" color="secondary">{a.updated}</Text>
              </div>
              <Pill label={a.status} intent={s.intent} variant="outlined" size="md" />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

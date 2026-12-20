import Link from "next/link";
import { Card } from "@/shared/components/Card";
import { Icon } from "@/shared/components/Icon";
import { Text } from "@/shared/ui";
import { AnalyticsChart } from "./AnalyticsChart";

export function ProjectAnalytics() {
  return (
    <Card className="tui-h-full tui-rounded-2xl">
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-3">
        <div>
          <Text as="h2" size="lg" weight="semibold">Project Analytics</Text>
          <Text as="p" size="sm" color="secondary">Weekly performance overview</Text>
        </div>
        <Link
          href="/analytics"
          aria-label="Open analytics"
          className="tui-w-8 tui-h-8 tui-shrink-0 tui-rounded-lg tui-border-1 tui-border-coal-200 tui-flex tui-items-center tui-justify-center tui-text-coal-800 tui-no-underline hover:tui-bg-coal-50"
        >
          <Icon name="arrow_outward" size="md" />
        </Link>
      </div>
      {/* Y-axis caption, left-aligned with the axis labels like the design */}
      <Text as="div" size="xs" color="secondary" className="tui-mt-4">Task</Text>
      <AnalyticsChart />
    </Card>
  );
}

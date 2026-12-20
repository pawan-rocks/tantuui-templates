import { Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { ProgressDonut } from "./ProgressDonut";
import { overallProgress } from "@/features/overview/data";

export function OverallProgress() {
  const legend = [
    { label: "Completed", value: overallProgress, dot: "tui-bg-indigo-600" },
    { label: "Remaining", value: 100 - overallProgress, dot: "tui-bg-coal-200" },
  ];
  return (
    <Card className="tui-h-full tui-rounded-2xl">
      <div className="tui-flex tui-flex-col tui-items-center tui-gap-4">
        <Text as="h2" size="lg" weight="semibold">Overall Progress</Text>
        <div className="tui-relative">
          <ProgressDonut value={overallProgress} />
          <Text as="div" size="4xl" weight="semibold" className="tui-absolute tui-inset-0 tui-flex tui-items-center tui-justify-center">
            {overallProgress}%
          </Text>
        </div>
        <ul className="tui-w-full tui-flex tui-flex-col tui-gap-2" style={{ maxWidth: "12rem" }}>
          {legend.map((l) => (
            <li key={l.label} className="tui-flex tui-items-center tui-justify-between">
              <span className="tui-flex tui-items-center tui-gap-2">
                <span className={`tui-w-2_5 tui-h-2_5 tui-rounded-full ${l.dot}`} aria-hidden="true" />
                <Text size="sm" color="secondary">{l.label}</Text>
              </span>
              <Text size="sm" weight="semibold">{l.value}%</Text>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

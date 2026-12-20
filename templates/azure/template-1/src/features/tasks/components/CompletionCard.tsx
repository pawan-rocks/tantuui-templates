import { Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { CompletionDonut } from "@/features/tasks/components/CompletionDonut";
import { completion } from "@/features/tasks/data";

const dotClass = {
  brandTertiary200: "tui-bg-brand-tertiary-200",
  warning500: "tui-bg-warning-500",
  info500: "tui-bg-info-500",
  success500: "tui-bg-success-500",
} as const;

export function CompletionCard() {
  return (
    <Card title="Task Completion">
      <div className="tui-flex tui-items-center tui-gap-4">
        <CompletionDonut />
        <ul className="tui-flex-1">
          {completion.map((c) => (
            <li key={c.name} className="tui-flex tui-items-center tui-justify-between tui-py-1">
              <span className="tui-flex tui-items-center tui-gap-2">
                <span className={`tui-w-2 tui-h-2 tui-rounded-full ${dotClass[c.tone]}`} />
                <Text size="xs">{c.name}</Text>
              </span>
              <Text size="xs" weight="semibold">{c.y}%</Text>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

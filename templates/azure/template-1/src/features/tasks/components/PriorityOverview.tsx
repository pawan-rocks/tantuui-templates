import { Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { PriorityBar } from "@/features/tasks/components/PriorityBar";
import { priorities } from "@/features/tasks/data";

export function PriorityOverview() {
  const total = priorities.reduce((n, p) => n + p.count, 0);
  return (
    <Card title="Priority Overview">
      <div className="tui-grid tui-grid-cols-3 tui-gap-2">
        {priorities.map((p) => (
          <div key={p.label} className="tui-rounded-md tui-p-3 tui-text-center tui-bg-white tui-border-1 tui-border-coal-200">
            <Text as="div" size="xs" weight="medium">{p.label}</Text>
            <Text as="div" size="2xl" weight="bold" className={p.text}>{p.count}</Text>
          </div>
        ))}
      </div>
      <PriorityBar />
      <Text as="p" size="xs" color="secondary">Total: {total} Tasks</Text>
    </Card>
  );
}

import { StatCard, StatGrid } from "@/shared/components/StatCard";
import { stats } from "@/features/tasks/data";

export function StatCards() {
  return (
    <StatGrid label="Task summary" cols={3}>
      {stats.map((s) => (
        <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} tone={s.tone} note={s.note} trend={s.trend ? { text: s.trend, srText: s.note } : undefined} />
      ))}
    </StatGrid>
  );
}

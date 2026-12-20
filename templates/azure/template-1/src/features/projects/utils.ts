import type { Project } from "./data";

export { fromIso, toIso, formatDayLong as formatDate } from "@/shared/utils/day";
import { csvCell } from "@/shared/utils/csv";

const CSV_HEADERS = ["name", "description", "status", "priority", "progress", "team", "start", "deadline"] as const;

export function toCsv(rows: Project[]): string {
  const lines = rows.map((p) =>
    [p.name, p.desc, p.status, p.priority, p.progress, p.team.join(" "), p.start, p.deadline].map(csvCell).join(","),
  );
  return [CSV_HEADERS.join(","), ...lines].join("\n");
}

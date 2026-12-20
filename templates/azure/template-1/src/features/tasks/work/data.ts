import type { Intent } from "@/shared/ui";
import { addDays, diffDays } from "@/shared/utils/day";
import { workload } from "../data";

/** Work item types, as in Azure DevOps. */
export type WorkItemType = "epic" | "feature" | "story" | "task" | "bug" | "issue" | "test";
export const workItemTypes: Record<WorkItemType, { label: string; icon: string; color: string }> = {
  epic: { label: "Epic", icon: "bolt", color: "var(--tui-color-orange-600)" },
  feature: { label: "Feature", icon: "emoji_events", color: "var(--tui-color-indigo-600)" },
  story: { label: "User Story", icon: "menu_book", color: "var(--tui-color-info-600)" },
  task: { label: "Task", icon: "task_alt", color: "var(--tui-color-warning-600)" },
  bug: { label: "Bug", icon: "bug_report", color: "var(--tui-color-danger-600)" },
  issue: { label: "Issue", icon: "report", color: "var(--tui-color-rose-600)" },
  test: { label: "Test Case", icon: "science", color: "var(--tui-color-success-600)" },
};
export const workItemTypeOptions = (Object.keys(workItemTypes) as WorkItemType[]).map((v) => ({ value: v, label: workItemTypes[v].label }));

export type WorkStatus = "todo" | "in_progress" | "dev_completed" | "on_qa" | "qa_completed" | "done" | "backlog" | "drop";
export const workStatuses: Record<WorkStatus, { label: string; intent: Intent }> = {
  todo: { label: "To Do", intent: "secondary" },
  in_progress: { label: "In Progress", intent: "warning" },
  dev_completed: { label: "Dev Completed", intent: "indigo" },
  on_qa: { label: "On QA", intent: "info" },
  qa_completed: { label: "QA Completed", intent: "info" },
  done: { label: "Done", intent: "success" },
  backlog: { label: "Backlog", intent: "secondary" },
  drop: { label: "Dropped", intent: "danger" },
};
/** Event colour per status on the calendar (library palette names). */
export const statusColor: Record<WorkStatus, string> = {
  todo: "coal",
  in_progress: "warning",
  dev_completed: "indigo",
  on_qa: "info",
  qa_completed: "teal",
  done: "success",
  backlog: "orange",
  drop: "danger",
};
export const workStatusOptions = (Object.keys(workStatuses) as WorkStatus[]).map((v) => ({ value: v, label: workStatuses[v].label }));

export interface WorkItem {
  id: string;
  title: string;
  type: WorkItemType;
  status: WorkStatus;
  /** Initials, as in the board's workload list */
  assignee: string;
  /** "yyyy-mm-dd" */
  created: string;
  /** "yyyy-mm-dd", only for done items */
  completed?: string;
  /** Hours logged so far (Azure "Completed Work") */
  hours: number;
  /** Azure fields */
  priority: number;
  /** Bugs and issues only */
  severity?: string;
  activity?: string;
  area: string;
  iteration: string;
  tags: string[];
  originalEstimate: number;
  remaining: number;
  /** "yyyy-mm-dd" */
  start?: string;
  /** Target / due date, "yyyy-mm-dd" */
  target?: string;
  parentId?: string;
  description?: string;
  /** Acceptance criteria (epic, feature, story, task) or repro steps (bug, issue, test case) */
  details?: string;
}

export const priorityOptions = [
  { value: "1", label: "1 - Critical" },
  { value: "2", label: "2 - High" },
  { value: "3", label: "3 - Medium" },
  { value: "4", label: "4 - Low" },
];
export const severityOptions = ["1 - Critical", "2 - High", "3 - Medium", "4 - Low"].map((v) => ({ value: v, label: v }));
export const activityOptions = ["Development", "Design", "Testing", "Deployment", "Documentation", "Requirements"].map((v) => ({ value: v, label: v }));
export const areaOptions = ["Web", "Mobile", "API", "Platform"].map((v) => ({ value: v, label: v }));
/** Two-week sprints from a fixed Monday. */
export const sprintOf = (iso: string) => `Sprint ${Math.max(1, 1 + Math.floor(diffDays("2026-01-05", iso) / 14))}`;
export const iterationOptions = (around: string) => {
  const n = Number(sprintOf(around).split(" ")[1]);
  return Array.from({ length: 9 }, (_, i) => n - 4 + i).filter((x) => x >= 1).map((x) => ({ value: `Sprint ${x}`, label: `Sprint ${x}` }));
};
/** Work item types that can be a parent (Azure hierarchy: Epic > Feature > Story/Task/Bug). */
export const isParentType = (t: WorkItemType) => t === "epic" || t === "feature";
/** Label of the details field for a type, as in Azure. */
export const detailsLabel = (t: WorkItemType) => (t === "bug" || t === "issue" ? "Repro steps" : t === "test" ? "Steps" : "Acceptance criteria");
export const showSeverity = (t: WorkItemType) => t === "bug" || t === "issue";

/** Calendar days from creation to completion, both days counted. Undefined until completed. */
export const daysToComplete = (i: WorkItem) => (i.completed ? diffDays(i.created, i.completed) + 1 : undefined);

export const assigneeOptions = workload.map((w) => ({ value: w.initials, label: w.name }));
export const assigneeName = (initials: string) => workload.find((w) => w.initials === initials)?.name ?? initials;

const TITLES = [
  "Login screen", "Password reset flow", "Dashboard widgets", "Export to CSV", "Search filters", "Notification settings",
  "Profile page", "Payment gateway", "Invoice PDF", "Onboarding wizard", "Role permissions", "Audit log",
  "Mobile navigation", "Dark mode", "Email templates", "Report scheduler", "File upload", "Team invites",
  "Kanban drag and drop", "Calendar sync", "API rate limits", "Webhook retries", "Accessibility pass", "Performance budget",
];
const TYPES: WorkItemType[] = ["task", "story", "task", "bug", "task", "feature", "story", "bug", "issue", "test", "task", "epic"];
const SAMPLE = 240;
const TAGS = ["ui", "backend", "customer", "security", "perf", "regression"];
const ACTIVITIES = ["Development", "Design", "Testing", "Deployment", "Documentation", "Requirements"];
const AREAS = ["Web", "Mobile", "API", "Platform"];

/** Sample work items spread from about 5 months back to 2 weeks ahead of `today` ("yyyy-mm-dd"). */
export function seedWorkItems(today: string): WorkItem[] {
  return Array.from({ length: SAMPLE }, (_, i) => {
    // Every fourth item lands on one of a few "busy" days (every 8th day), so some days have several tasks
    const spread = ((i * 37) % 160) - 140;
    const off = i % 4 === 0 ? Math.round(spread / 8) * 8 : spread;
    const age = -off;
    const r = (i * 13) % 10;
    let status: WorkStatus;
    if (off > 0) status = r < 6 ? "todo" : "backlog";
    else if (age > 30) status = r < 7 ? "done" : r < 8 ? "drop" : r < 9 ? "qa_completed" : "backlog";
    else if (age > 7) status = (["done", "done", "qa_completed", "on_qa", "dev_completed", "in_progress", "done", "backlog"] as const)[r % 8];
    else status = (["todo", "in_progress", "dev_completed", "on_qa", "qa_completed", "todo", "backlog", "in_progress"] as const)[r % 8];
    const created = addDays(today, off);
    const finished = addDays(created, 1 + ((i * 3) % 9));
    const completed = status === "done" ? (finished > today ? today : finished) : undefined;
    const type = TYPES[i % TYPES.length];
    const hours = status === "done" ? 2 + ((i * 5) % 38) : status === "todo" || status === "backlog" ? 0 : 1 + ((i * 3) % 20);
    const originalEstimate = 4 + ((i * 3) % 5) * 4;
    const title = `${TITLES[i % TITLES.length]}${i >= TITLES.length ? ` #${Math.floor(i / TITLES.length) + 1}` : ""}`;
    return {
      id: `WI-${1001 + i}`,
      title,
      type,
      status,
      assignee: workload[(i + (i >> 2)) % workload.length].initials,
      created,
      completed,
      hours,
      priority: 1 + ((i * 7 + (i >> 2)) % 4),
      severity: type === "bug" || type === "issue" ? ["1 - Critical", "2 - High", "3 - Medium", "4 - Low"][(i * 3) % 4] : undefined,
      activity: ACTIVITIES[(i * 5) % ACTIVITIES.length],
      area: AREAS[i % AREAS.length],
      iteration: sprintOf(created),
      tags: i % 3 === 0 ? [TAGS[i % TAGS.length], TAGS[(i + 2) % TAGS.length]] : [TAGS[i % TAGS.length]],
      originalEstimate,
      remaining: status === "done" || status === "drop" ? 0 : Math.max(0, originalEstimate - hours),
      start: created,
      target: addDays(created, 3 + (i % 10)),
      description: `Sample ${workItemTypes[type].label.toLowerCase()}: ${title.toLowerCase()}.`,
    };
  });
}

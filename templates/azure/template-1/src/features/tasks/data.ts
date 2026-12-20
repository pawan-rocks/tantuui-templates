import type { Intent } from "@/shared/ui";

export type ColumnId = "todo" | "progress" | "review" | "done";
export type Priority = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  title: string;
  tag: string;
  tagIntent: Intent;
  /** "yyyy-mm-dd" */
  due: string;
  assignee: string;
  /** tui-bg-* class for the status dot */
  dot: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  count: number;
  /** tui-bg-* class for the column header */
  headerBg: string;
  contentBg: string;
  borderBg: string;
  tasks: Task[];
}

/** Board columns. Tasks come from the shared work items (see `TasksContext`). */
export const boardColumns: Omit<Column, "count" | "tasks">[] = [
  { id: "todo", title: "To Do", headerBg: "tui-bg-brand-tertiary-100", contentBg: "tui-bg-brand-tertiary-50", borderBg: "tui-border-brand-tertiary-200" },
  { id: "progress", title: "In Progress", headerBg: "tui-bg-warning-100", contentBg: "tui-bg-warning-50", borderBg: "tui-border-warning-200" },
  { id: "review", title: "In Review", headerBg: "tui-bg-info-100", contentBg: "tui-bg-info-50", borderBg: "tui-border-info-200" },
  { id: "done", title: "Done", headerBg: "tui-bg-success-100", contentBg: "tui-bg-success-50", borderBg: "tui-border-success-200" },
];

export const stats = [
  { label: "Total Task", value: 48, trend: "+8", note: "this week", icon: "fact_check", tone: "info" },
  { label: "In Progress", value: 16, trend: undefined, note: "4 due today", icon: "monitoring", tone: "warning" },
  { label: "Completed", value: 24, trend: "+12", note: "this week", icon: "task_alt", tone: "success" },
] as const;

export const completion = [
  { name: "To Do", y: 28, tone: "brandTertiary200" },
  { name: "In Progress", y: 18, tone: "warning500" },
  { name: "In Review", y: 11, tone: "info500" },
  { name: "Done", y: 43, tone: "success500" },
] as const;

export const todayTasks = [
  { id: "a", title: "Design Homepage", tag: "Design", intent: "info", time: "9:00 AM", done: true },
  { id: "b", title: "Update Components", tag: "Design", intent: "info", time: "10:30 AM", done: true },
  { id: "c", title: "Review Prototype", tag: "Review", intent: "indigo", time: "1:00 PM", done: false },
  { id: "d", title: "Review Dashboard", tag: "Review", intent: "indigo", time: "2:00 PM", done: false },
  { id: "e", title: "Client Meeting", tag: "Meeting", intent: "warning", time: "3:15 PM", done: false },
  { id: "f", title: "Send Invoice", tag: "Finance", intent: "success", time: "4:30 PM", done: false },
] as const;

/** `offset` = days from today */
export const upcoming: { offset: number; title: string; priority: Priority }[] = [
  { offset: 0, title: "Design Homepage", priority: "High" },
  { offset: 1, title: "Client Meeting", priority: "Medium" },
  { offset: 3, title: "Review Prototype", priority: "Low" },
  { offset: 5, title: "Sprint Planning", priority: "Medium" },
  { offset: 7, title: "Release v2.1", priority: "High" },
];

export type ActivityTone = "info" | "success" | "indigo" | "danger";
export const timeline: { time: string; who: string; initials: string; text: string; ago: string; icon: string; tone: ActivityTone }[] = [
  { time: "09:20", who: "Aarav", initials: "AJ", text: "moved “Dashboard UI” → In Progress", ago: "2m ago", icon: "arrow_forward", tone: "info" },
  { time: "10:15", who: "Sneha", initials: "SM", text: "completed “wireframe”", ago: "15m ago", icon: "check", tone: "success" },
  { time: "11:40", who: "Manish", initials: "MC", text: "added comment to “Mobile App Layout”", ago: "30m ago", icon: "chat_bubble", tone: "indigo" },
  { time: "13:10", who: "Esha", initials: "ED", text: "changed Priority → High", ago: "1h ago", icon: "flag", tone: "danger" },
  { time: "14:25", who: "Dhruv", initials: "DC", text: "moved “Logo Revision” → In Review", ago: "2h ago", icon: "arrow_forward", tone: "info" },
  { time: "15:05", who: "Sneha", initials: "SM", text: "completed “Color System”", ago: "3h ago", icon: "check", tone: "success" },
];

export const workload = [
  { name: "Aarav Joshi", initials: "AJ", pct: 80 },
  { name: "Sneha Mehta", initials: "SM", pct: 65 },
  { name: "Manish Chauhan", initials: "MC", pct: 48 },
  { name: "Esha Desai", initials: "ED", pct: 72 },
];

export const priorities = [
  { label: "High", count: 6, text: "tui-text-danger-700", tone: "danger500" },
  { label: "Medium", count: 14, text: "tui-text-warning-700", tone: "warning500" },
  { label: "Low", count: 28, text: "tui-text-info-700", tone: "brandBlue600" },
] as const;

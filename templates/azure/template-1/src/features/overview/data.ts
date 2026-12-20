import type { Intent } from "@/shared/ui";

export const overviewKpis = [
  { label: "Active Projects", value: "24", change: "+12%", icon: "check_circle" },
  { label: "Tasks Completed", value: "186", change: "+8%", icon: "check_box" },
  { label: "Team members", value: "32", change: "+3", icon: "group" },
  { label: "Efficiency", value: "92%", change: "+8%", icon: "settings_suggest" },
] as const;

/** Tasks completed per day: this week vs last week. `highlight` marks the annotated point. */
export const projectAnalytics = {
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  thisWeek: [3.3, 4.7, 3.6, 6.2, 5.2, 6.3, 5.2],
  lastWeek: [4.6, 4.2, 5.0, 5.0, 5.9, 6.1, 4.7],
  highlight: { index: 3, label: "+24%" },
} as const;

export type ProjectPriority = "High" | "Medium" | "Low";

/** `deadline` is days from today; same projects and deadlines as the Projects page. */
export const overviewProjects: { name: string; team: string[]; hoursDone: number; hoursTotal: number; deadline: number; priority: ProjectPriority }[] = [
  { name: "Management App", team: ["SM", "AJ", "ED"], hoursDone: 120, hoursTotal: 255, deadline: 12, priority: "High" },
  { name: "Clinic Management", team: ["MC", "DC", "SM"], hoursDone: 64, hoursTotal: 180, deadline: 18, priority: "Low" },
  { name: "Educational App", team: ["ED", "AJ", "MC"], hoursDone: 15, hoursTotal: 90, deadline: 25, priority: "High" },
];

export const priorityStyle: Record<ProjectPriority, { intent: Intent; icon: string }> = {
  High: { intent: "indigo", icon: "arrow_drop_up" },
  Medium: { intent: "warning", icon: "remove" },
  Low: { intent: "danger", icon: "arrow_drop_down" },
};

export type ActivityStatus = "In Progress" | "Pending" | "Done";

export const recentActivity: { title: string; updated: string; status: ActivityStatus }[] = [
  { title: "Website Redesign", updated: "Updated 2 hours ago", status: "In Progress" },
  { title: "Mobile App", updated: "Updated 2 hours ago", status: "Pending" },
  { title: "Brand Strategy", updated: "Updated 2 hours ago", status: "In Progress" },
];

export const activityStatusStyle: Record<ActivityStatus, { intent: Intent; dot: string }> = {
  "In Progress": { intent: "indigo", dot: "tui-bg-coal-300" },
  Pending: { intent: "warning", dot: "tui-bg-warning-500" },
  Done: { intent: "success", dot: "tui-bg-success-500" },
};

/** People shown in the Recent Activity avatar stack, plus how many more are hidden. */
export const activityPeople = { initials: ["S", "M", "E", "A"], more: 8 } as const;

export const overallProgress = 73;

export type Department = "Design" | "Engineering" | "Management";

export const clockIns: { name: string; role: string; department: Department; time: string }[] = [
  { name: "Kavya Iyer", role: "UI/UX Designer", department: "Design", time: "09:15" },
  { name: "Rohan Gupta", role: "Project Manager", department: "Management", time: "09:20" },
  { name: "Priya Nair", role: "PHP Developer", department: "Engineering", time: "09:05" },
  { name: "Arjun Reddy", role: "UX Designer", department: "Design", time: "09:30" },
  { name: "Neha Sharma", role: "Frontend Developer", department: "Engineering", time: "09:12" },
];

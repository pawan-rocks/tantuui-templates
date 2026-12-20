import type { Intent } from "@/shared/ui";
import { addDays } from "@/shared/utils/day";

export type ProjectStatus = "In Progress" | "Pending" | "Completed" | "On Hold";
export type ProjectPriority = "High" | "Medium" | "Low";

export interface Project {
  id: string;
  name: string;
  desc: string;
  /** Material Symbols name */
  icon: string;
  status: ProjectStatus;
  progress: number;
  /** Member initials */
  team: string[];
  /** ISO date (yyyy-mm-dd) */
  start: string;
  /** ISO date (yyyy-mm-dd) */
  deadline: string;
  priority: ProjectPriority;
  /** Owned by the signed-in user (Aarav Joshi, "AJ") */
  mine: boolean;
  atRisk: boolean;
}

export const statuses: ProjectStatus[] = ["In Progress", "Pending", "Completed", "On Hold"];
export const priorities: ProjectPriority[] = ["High", "Medium", "Low"];

export const members = [
  { name: "Aarav Joshi", initials: "AJ" },
  { name: "Sneha Mehta", initials: "SM" },
  { name: "Manish Chauhan", initials: "MC" },
  { name: "Esha Desai", initials: "ED" },
  { name: "Dev Chopra", initials: "DC" },
];

export const statusStyle: Record<ProjectStatus, { intent: Intent; icon: string }> = {
  "In Progress": { intent: "success", icon: "circle" },
  Pending: { intent: "warning", icon: "circle" },
  Completed: { intent: "indigo", icon: "check" },
  "On Hold": { intent: "info", icon: "pause" },
};

export const priorityStyle: Record<ProjectPriority, { intent: Intent; icon: string }> = {
  High: { intent: "indigo", icon: "signal_cellular_alt" },
  Medium: { intent: "warning", icon: "signal_cellular_alt_2_bar" },
  Low: { intent: "danger", icon: "arrow_downward" },
};

const p = (
  id: number,
  name: string,
  desc: string,
  icon: string,
  status: ProjectStatus,
  progress: number,
  team: string,
  start: number,
  deadline: number,
  priority: ProjectPriority,
  flags: "" | "mine" | "risk" | "mine+risk" = "",
) => (today: string): Project => ({
  id: `p${id}`,
  name,
  desc,
  icon,
  status,
  progress,
  team: team.split(" "),
  start: addDays(today, start),
  deadline: addDays(today, deadline),
  priority,
  mine: flags.includes("mine"),
  atRisk: flags.includes("risk"),
});

/**
 * Seed projects with dates relative to `today` ("yyyy-mm-dd").
 * The two numbers in each row are start and deadline, in days from today.
 */
export function seedProjects(today: string): Project[] {
  return seeds.map((make) => make(today));
}

/** Seed ids are p1..p24; created and imported projects use other prefixes. */
export const isSeedProject = (id: string) => /^p\d+$/.test(id);

const seeds: ((today: string) => Project)[] = [
  p(1, "Management App", "Internal tool to manage operations and resources", "folder", "In Progress", 60, "SM AJ ED MC DC", -30, 12, "High", "mine"),
  p(2, "Clinic Management", "Patient and clinic operations management system", "favorite", "Pending", 25, "MC DC SM AJ", -21, 18, "Low", "mine"),
  p(3, "Educational App", "Learning platform for students and teachers", "school", "In Progress", 73, "ED AJ MC SM DC", -42, 25, "High", "mine"),
  p(4, "Brand Strategy", "Brand and marketing strategy execution", "target", "Completed", 100, "SM ED AJ", -77, -11, "Medium"),
  p(5, "Mobile App", "Cross-platform mobile application", "smartphone", "On Hold", 40, "MC ED AJ", -57, 30, "Medium", "mine+risk"),
  p(6, "Website Redesign", "New marketing site and design system", "web", "In Progress", 72, "AJ SM MC", -61, 12, "High"),
  p(7, "API Platform", "Public REST API and developer docs", "api", "Pending", 30, "AJ MC", -16, 76, "Medium"),
  p(8, "Brand Refresh", "Logo, color and typography update", "palette", "Completed", 100, "SM ED", -103, -3, "Low"),
  p(9, "Payments Gateway", "Checkout and subscription billing", "payments", "In Progress", 55, "DC AJ MC", -50, 40, "High", "mine"),
  p(10, "Data Warehouse", "Central analytics storage and pipelines", "database", "In Progress", 48, "MC DC", -37, 52, "Medium"),
  p(11, "Customer Portal", "Self-service portal for customer accounts", "support_agent", "Pending", 15, "SM ED AJ", 2, 96, "Medium"),
  p(12, "HR Onboarding", "Digital onboarding flow for new hires", "badge", "Completed", 100, "ED SM", -143, -32, "Low"),
  p(13, "Inventory Tracker", "Stock levels and reorder alerts", "inventory_2", "In Progress", 66, "MC AJ", -64, 20, "Medium", "mine"),
  p(14, "Design System", "Shared components and tokens", "dashboard_customize", "In Progress", 82, "SM ED DC", -91, 8, "High"),
  p(15, "Security Audit", "Penetration testing and fixes", "shield", "In Progress", 35, "DC MC", -26, 15, "High", "risk"),
  p(16, "Marketing Site", "Campaign landing pages", "campaign", "Completed", 100, "SM AJ", -121, -21, "Low"),
  p(17, "Support Chatbot", "AI assistant for first-line support", "smart_toy", "On Hold", 20, "AJ DC", -13, 91, "Low"),
  p(18, "Reporting Suite", "Scheduled reports and exports", "monitoring", "In Progress", 58, "MC SM ED", -47, 48, "Medium"),
  p(19, "Mobile Checkout", "One-tap checkout for the mobile app", "shopping_cart", "Pending", 10, "AJ ED", 5, 111, "Medium", "mine"),
  p(20, "Partner Portal", "Resources and billing for partners", "handshake", "In Progress", 44, "DC SM", -32, 60, "Low"),
  p(21, "Accessibility Pass", "WCAG 2.2 fixes across products", "accessibility_new", "Completed", 100, "ED MC", -111, -26, "Medium"),
  p(22, "Docs Revamp", "Restructure the knowledge base", "menu_book", "Pending", 5, "SM", 10, 103, "Low"),
  p(23, "Notifications Service", "Email, push and in-app delivery", "notifications", "In Progress", 62, "MC DC AJ", -54, 27, "High", "mine"),
  p(24, "Localization", "Multi-language support", "translate", "Completed", 100, "ED SM AJ", -131, -16, "Low"),
];

import type { Intent } from "@/shared/ui";
import { addDays } from "@/shared/utils/day";

export type MemberStatus = "Active" | "Inactive";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  projects: number;
  status: MemberStatus;
  /** "yyyy-mm-dd" */
  joined: string;
}

export interface TeamInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  lead: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  intent: Intent;
  permissions: PermissionId[];
}

export interface Invitation {
  id: string;
  email: string;
  role: string;
  team: string;
  invitedBy: string;
  /** "yyyy-mm-dd" */
  sent: string;
}

export const teams: TeamInfo[] = [
  { id: "product", name: "Product", description: "Roadmap, discovery and delivery", icon: "inventory_2", lead: "Elena Esbella" },
  { id: "design", name: "Design", description: "UI, UX and brand", icon: "palette", lead: "Doglas Martini" },
  { id: "engineering", name: "Engineering", description: "Frontend and backend development", icon: "code", lead: "Brand Villalobos" },
  { id: "qa", name: "QA", description: "Testing and release quality", icon: "fact_check", lead: "Priya Nair" },
  { id: "devops", name: "DevOps", description: "Infrastructure and CI/CD", icon: "cloud", lead: "Dev Chopra" },
  { id: "marketing", name: "Marketing", description: "Campaigns and content", icon: "campaign", lead: "Kavya Iyer" },
  { id: "sales", name: "Sales", description: "Pipeline and customer success", icon: "handshake", lead: "Rohan Gupta" },
  { id: "support", name: "Support", description: "Customer help desk", icon: "support_agent", lead: "Neha Sharma" },
];

export const permissions = [
  { id: "projects.view", group: "Projects", label: "View projects" },
  { id: "projects.edit", group: "Projects", label: "Create and edit projects" },
  { id: "projects.delete", group: "Projects", label: "Delete projects" },
  { id: "tasks.manage", group: "Tasks", label: "Create and assign tasks" },
  { id: "team.view", group: "Team", label: "View members" },
  { id: "team.manage", group: "Team", label: "Invite and remove members" },
  { id: "reports.view", group: "Analytics", label: "View analytics and reports" },
  { id: "reports.export", group: "Analytics", label: "Export data" },
  { id: "settings.manage", group: "Workspace", label: "Manage workspace settings" },
  { id: "billing.manage", group: "Workspace", label: "Manage billing" },
] as const;
export type PermissionId = (typeof permissions)[number]["id"];

const all = permissions.map((p) => p.id);
export const initialRoles: Role[] = [
  { id: "admin", name: "Admin", description: "Full access to the workspace", intent: "danger", permissions: [...all] },
  { id: "pm", name: "Project Manager", description: "Runs projects and teams", intent: "indigo", permissions: ["projects.view", "projects.edit", "projects.delete", "tasks.manage", "team.view", "team.manage", "reports.view", "reports.export"] },
  { id: "designer", name: "UI/UX Designer", description: "Works on assigned projects", intent: "info", permissions: ["projects.view", "tasks.manage", "team.view", "reports.view"] },
  { id: "frontend", name: "Frontend Developer", description: "Works on assigned projects", intent: "info", permissions: ["projects.view", "tasks.manage", "team.view", "reports.view"] },
  { id: "backend", name: "Backend Developer", description: "Works on assigned projects", intent: "info", permissions: ["projects.view", "tasks.manage", "team.view", "reports.view"] },
  { id: "qa", name: "QA Engineer", description: "Tests and reports issues", intent: "teal", permissions: ["projects.view", "tasks.manage", "team.view"] },
  { id: "viewer", name: "Viewer", description: "Read-only access", intent: "coal", permissions: ["projects.view", "team.view", "reports.view"] },
];

// name, role, team, projects, status, joined (days before today)
const rows: [string, string, string, number, MemberStatus, number][] = [
  ["Elena Esbella", "Project Manager", "Product", 5, "Active", 131],
  ["Doglas Martini", "UI/UX Designer", "Design", 4, "Active", 127],
  ["Brand Villalobos", "Frontend Developer", "Engineering", 6, "Active", 122],
  ["Mohammad Ali", "Backend Developer", "Engineering", 3, "Active", 120],
  ["Aarav Joshi", "Admin", "Product", 8, "Active", 410],
  ["Sneha Mehta", "UI/UX Designer", "Design", 5, "Active", 360],
  ["Manish Chauhan", "Backend Developer", "Engineering", 6, "Active", 300],
  ["Esha Desai", "Frontend Developer", "Engineering", 4, "Active", 280],
  ["Dev Chopra", "Backend Developer", "DevOps", 4, "Active", 260],
  ["Priya Nair", "QA Engineer", "QA", 5, "Active", 240],
  ["Kavya Iyer", "Project Manager", "Marketing", 3, "Active", 220],
  ["Rohan Gupta", "Project Manager", "Sales", 2, "Active", 210],
  ["Neha Sharma", "Viewer", "Support", 1, "Active", 200],
  ["Arjun Reddy", "UI/UX Designer", "Design", 3, "Active", 190],
  ["Ishita Kapoor", "Frontend Developer", "Engineering", 4, "Active", 180],
  ["Vikram Singh", "Backend Developer", "Engineering", 5, "Active", 170],
  ["Ananya Rao", "QA Engineer", "QA", 3, "Active", 160],
  ["Karan Malhotra", "Backend Developer", "DevOps", 2, "Active", 150],
  ["Meera Pillai", "Viewer", "Marketing", 1, "Active", 140],
  ["Siddharth Jain", "Frontend Developer", "Engineering", 3, "Active", 110],
  ["Tanvi Shah", "UI/UX Designer", "Design", 2, "Active", 100],
  ["Rahul Verma", "Project Manager", "Product", 4, "Active", 95],
  ["Pooja Bhat", "QA Engineer", "QA", 2, "Active", 90],
  ["Nikhil Menon", "Backend Developer", "Engineering", 3, "Active", 80],
  ["Sara Thomas", "Viewer", "Sales", 1, "Active", 70],
  ["Aditya Kulkarni", "Frontend Developer", "Engineering", 2, "Active", 60],
  ["Riya Sen", "UI/UX Designer", "Design", 2, "Active", 50],
  ["Harsh Patel", "Backend Developer", "DevOps", 2, "Active", 40],
  ["Diya Agarwal", "Viewer", "Support", 1, "Active", 30],
  ["Yash Bansal", "QA Engineer", "QA", 1, "Active", 20],
  ["Lakshmi Iyer", "Project Manager", "Product", 0, "Inactive", 340],
  ["Omar Farooq", "Frontend Developer", "Engineering", 0, "Inactive", 250],
];

export const emailFor = (name: string) => `${name.toLowerCase().replace(/[^a-z ]/g, "").trim().replace(/\s+/g, ".")}@company.com`;

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

/** Seed members with join dates relative to `today` ("yyyy-mm-dd"). Seed ids are m1..m32. */
export function seedMembers(today: string): Member[] {
  return rows.map(([name, role, team, projects, status, daysAgo], i) => ({
    id: `m${i + 1}`,
    name,
    email: emailFor(name),
    role,
    team,
    projects,
    status,
    joined: addDays(today, -daysAgo),
  }));
}
export const isSeedMember = (id: string) => /^m\d+$/.test(id);

export function seedInvitations(today: string): Invitation[] {
  return [
    { id: "i1", email: "farah.khan@company.com", role: "UI/UX Designer", team: "Design", invitedBy: "Aarav Joshi", sent: addDays(today, -2) },
    { id: "i2", email: "leo.dsouza@company.com", role: "Backend Developer", team: "Engineering", invitedBy: "Elena Esbella", sent: addDays(today, -5) },
  ];
}
export const isSeedInvite = (id: string) => /^i\d+$/.test(id);

/** Invitations expire 7 days after they are sent. */
export const INVITE_DAYS = 7;

export const statusIntent: Record<MemberStatus, Intent> = { Active: "success", Inactive: "coal" };

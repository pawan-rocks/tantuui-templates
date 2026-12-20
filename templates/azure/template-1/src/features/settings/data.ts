import { addDays } from "@/shared/utils/day";

export type SectionId = "general" | "organization" | "access" | "projects" | "integrations" | "notifications" | "security" | "audit";

export const sections: { id: SectionId; label: string; icon: string; description: string }[] = [
  { id: "general", label: "General", icon: "settings", description: "Configure your workspace preferences and basic information." },
  { id: "organization", label: "Organization", icon: "corporate_fare", description: "Company details used on invoices and in member emails." },
  { id: "access", label: "Users & Access", icon: "group", description: "Control who can join the workspace and what they get by default." },
  { id: "projects", label: "Project Settings", icon: "folder", description: "Defaults for new projects and how work time is counted." },
  { id: "integrations", label: "Integrations", icon: "link", description: "Connect the tools your team already uses." },
  { id: "notifications", label: "Notifications", icon: "notifications", description: "Choose which events notify people and through which channel." },
  { id: "security", label: "Security", icon: "shield", description: "Sign-in, session and network rules for everyone in the workspace." },
  { id: "audit", label: "Audit Logs", icon: "description", description: "A record of important changes made in this workspace." },
];

export const integrations = [
  { id: "slack", name: "Slack", description: "Post project updates to channels", icon: "tag" },
  { id: "teams", name: "Microsoft Teams", description: "Notifications and meeting links", icon: "groups" },
  { id: "github", name: "GitHub", description: "Link commits and pull requests to tasks", icon: "code" },
  { id: "jira", name: "Jira", description: "Two-way sync for issues", icon: "bug_report" },
  { id: "drive", name: "Google Drive", description: "Attach files from Drive", icon: "add_to_drive" },
  { id: "outlook", name: "Outlook Calendar", description: "Show deadlines in calendars", icon: "calendar_month" },
] as const;
export type IntegrationId = (typeof integrations)[number]["id"];

export const notificationEvents = [
  { id: "assigned", label: "Task assigned to me" },
  { id: "due", label: "Task due within 24 hours" },
  { id: "mention", label: "Mentioned in a comment" },
  { id: "status", label: "Project status changed" },
  { id: "joined", label: "New member joined" },
  { id: "report", label: "Weekly summary report" },
] as const;
export type EventId = (typeof notificationEvents)[number]["id"];
export const channels = [
  { id: "email", label: "Email" },
  { id: "inApp", label: "In-app" },
  { id: "push", label: "Push" },
] as const;
export type ChannelId = (typeof channels)[number]["id"];

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export interface Settings {
  general: {
    logo: string | null;
    workspaceName: string;
    description: string;
    timezone: string;
    dateFormat: string;
    language: string;
    weekStart: "monday" | "sunday";
  };
  organization: {
    name: string;
    legalName: string;
    industry: string;
    size: string;
    website: string;
    billingEmail: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    taxId: string;
  };
  access: {
    defaultRole: string;
    whoCanInvite: "admins" | "managers" | "everyone";
    allowedDomains: string;
    requireApproval: boolean;
    guestAccess: boolean;
    inviteExpiryDays: string;
  };
  projects: {
    defaultStatus: string;
    defaultPriority: string;
    idPrefix: string;
    workingDays: (typeof weekdays)[number][];
    hoursPerDay: string;
    allowOverallocation: boolean;
    requireDeadline: boolean;
    autoArchive: string;
  };
  integrations: Record<IntegrationId, boolean>;
  notifications: {
    matrix: Record<EventId, ChannelId[]>;
    digest: "off" | "daily" | "weekly";
    weekendQuiet: boolean;
  };
  security: {
    require2fa: boolean;
    sso: boolean;
    ssoProvider: string;
    passwordMinLength: string;
    passwordExpiry: string;
    sessionTimeout: string;
    ipAllowlist: string;
  };
}

export const defaultSettings: Settings = {
  general: {
    logo: null,
    workspaceName: "Workspace",
    description: "A centralized platform to manage projects, tasks, teams, and resources.",
    timezone: "Asia/Kolkata",
    dateFormat: "DD MMM YYYY",
    language: "en-IN",
    weekStart: "monday",
  },
  organization: {
    name: "Company Pvt. Ltd.",
    legalName: "Company Private Limited",
    industry: "software",
    size: "51-200",
    website: "https://company.com",
    billingEmail: "billing@company.com",
    phone: "+91 80 4000 1234",
    address: "4th Floor, Prestige Tech Park",
    city: "Bengaluru",
    country: "IN",
    taxId: "",
  },
  access: {
    defaultRole: "Viewer",
    whoCanInvite: "managers",
    allowedDomains: "company.com",
    requireApproval: true,
    guestAccess: false,
    inviteExpiryDays: "7",
  },
  projects: {
    defaultStatus: "Pending",
    defaultPriority: "Medium",
    idPrefix: "PRJ",
    workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    hoursPerDay: "8",
    allowOverallocation: false,
    requireDeadline: true,
    autoArchive: "90",
  },
  integrations: { slack: true, teams: false, github: true, jira: false, drive: false, outlook: true },
  notifications: {
    matrix: {
      assigned: ["email", "inApp", "push"],
      due: ["email", "inApp"],
      mention: ["inApp", "push"],
      status: ["inApp"],
      joined: ["email"],
      report: ["email"],
    },
    digest: "daily",
    weekendQuiet: true,
  },
  security: {
    require2fa: true,
    sso: false,
    ssoProvider: "entra",
    passwordMinLength: "12",
    passwordExpiry: "never",
    sessionTimeout: "480",
    ipAllowlist: "",
  },
};

const opts = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));

export const options = {
  timezone: opts([
    ["Asia/Kolkata", "(UTC+05:30) India Standard Time (IST)"],
    ["UTC", "(UTC+00:00) Coordinated Universal Time"],
    ["Europe/London", "(UTC+00:00) London"],
    ["Europe/Berlin", "(UTC+01:00) Berlin, Paris"],
    ["Asia/Dubai", "(UTC+04:00) Dubai"],
    ["Asia/Singapore", "(UTC+08:00) Singapore"],
    ["Asia/Tokyo", "(UTC+09:00) Tokyo"],
    ["Australia/Sydney", "(UTC+10:00) Sydney"],
    ["America/New_York", "(UTC−05:00) Eastern Time (US)"],
    ["America/Los_Angeles", "(UTC−08:00) Pacific Time (US)"],
  ]),
  language: opts([["en-IN", "English (India)"], ["en-US", "English (US)"], ["en-GB", "English (UK)"], ["hi-IN", "Hindi"], ["de-DE", "German"], ["fr-FR", "French"]]),
  weekStart: opts([["monday", "Monday"], ["sunday", "Sunday"]]),
  industry: opts([["software", "Software & IT"], ["finance", "Finance"], ["health", "Healthcare"], ["education", "Education"], ["retail", "Retail"], ["manufacturing", "Manufacturing"], ["other", "Other"]]),
  size: opts([["1-10", "1–10 employees"], ["11-50", "11–50 employees"], ["51-200", "51–200 employees"], ["201-1000", "201–1,000 employees"], ["1000+", "1,000+ employees"]]),
  country: opts([["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["DE", "Germany"], ["SG", "Singapore"], ["AE", "United Arab Emirates"], ["AU", "Australia"]]),
  role: opts([["Viewer", "Viewer"], ["QA Engineer", "QA Engineer"], ["Frontend Developer", "Frontend Developer"], ["Backend Developer", "Backend Developer"], ["UI/UX Designer", "UI/UX Designer"], ["Project Manager", "Project Manager"]]),
  whoCanInvite: opts([["admins", "Admins only"], ["managers", "Admins and project managers"], ["everyone", "Every member"]]),
  inviteExpiry: opts([["3", "3 days"], ["7", "7 days"], ["14", "14 days"], ["30", "30 days"]]),
  projectStatus: opts([["Pending", "Pending"], ["In Progress", "In Progress"], ["On Hold", "On Hold"]]),
  priority: opts([["High", "High"], ["Medium", "Medium"], ["Low", "Low"]]),
  autoArchive: opts([["never", "Never"], ["30", "30 days after completion"], ["60", "60 days after completion"], ["90", "90 days after completion"]]),
  digest: opts([["off", "Off"], ["daily", "Daily at 9:00 AM"], ["weekly", "Weekly on Monday"]]),
  ssoProvider: opts([["entra", "Microsoft Entra ID"], ["google", "Google Workspace"], ["okta", "Okta"], ["saml", "Custom SAML 2.0"]]),
  passwordExpiry: opts([["never", "Never"], ["90", "Every 90 days"], ["180", "Every 180 days"], ["365", "Every year"]]),
  sessionTimeout: opts([["60", "1 hour"], ["240", "4 hours"], ["480", "8 hours"], ["1440", "24 hours"], ["10080", "7 days"]]),
};

/** Example of each date format, for the dropdown labels. */
export function dateFormatOptions(today: string) {
  const [y, m, d] = today.split("-");
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1];
  return [
    { value: "DD MMM YYYY", label: `DD MMM YYYY (e.g. ${d} ${mon} ${y})` },
    { value: "DD/MM/YYYY", label: `DD/MM/YYYY (e.g. ${d}/${m}/${y})` },
    { value: "MM/DD/YYYY", label: `MM/DD/YYYY (e.g. ${m}/${d}/${y})` },
    { value: "YYYY-MM-DD", label: `YYYY-MM-DD (e.g. ${today})` },
  ];
}

export interface AuditEntry {
  id: string;
  /** "yyyy-mm-dd" */
  day: string;
  time: string;
  user: string;
  action: AuditAction;
  target: string;
  ip: string;
}
export type AuditAction = "Settings" | "Member" | "Project" | "Security" | "Integration" | "Sign-in";
export const auditActions: AuditAction[] = ["Settings", "Member", "Project", "Security", "Integration", "Sign-in"];

// days ago, time, user, action, target, ip
const auditRows: [number, string, string, AuditAction, string, string][] = [
  [0, "09:20", "Aarav Joshi", "Sign-in", "Signed in with Microsoft Entra ID", "103.21.58.14"],
  [0, "08:55", "Elena Esbella", "Project", "Changed Management App status to In Progress", "103.21.58.22"],
  [1, "17:42", "Aarav Joshi", "Member", "Invited farah.khan@company.com as UI/UX Designer", "103.21.58.14"],
  [1, "15:10", "Dev Chopra", "Integration", "Connected GitHub", "49.37.112.9"],
  [2, "11:05", "Aarav Joshi", "Security", "Required two-step verification for all members", "103.21.58.14"],
  [3, "16:30", "Elena Esbella", "Member", "Changed Mohammad Ali's role to Backend Developer", "103.21.58.22"],
  [4, "10:12", "Rohan Gupta", "Project", "Created project Customer Portal", "122.171.20.5"],
  [5, "14:48", "Elena Esbella", "Member", "Invited leo.dsouza@company.com as Backend Developer", "103.21.58.22"],
  [6, "09:02", "Aarav Joshi", "Settings", "Changed default timezone to India Standard Time", "103.21.58.14"],
  [8, "13:37", "Kavya Iyer", "Sign-in", "Failed sign-in attempt (wrong password)", "157.45.88.201"],
  [9, "18:20", "Aarav Joshi", "Integration", "Connected Outlook Calendar", "103.21.58.14"],
  [12, "12:00", "Aarav Joshi", "Member", "Removed omar.farooq@company.com", "103.21.58.14"],
];

export function seedAudit(today: string): AuditEntry[] {
  return auditRows.map(([ago, time, user, action, target, ip], i) => ({ id: `a${i + 1}`, day: addDays(today, -ago), time, user, action, target, ip }));
}

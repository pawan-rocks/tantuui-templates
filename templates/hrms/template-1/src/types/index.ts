export type IconName =
  | "overview" | "people" | "department" | "org" | "attendance" | "shift" | "holiday" | "leave"
  | "payroll" | "recruitment" | "performance" | "documents" | "calendar" | "reports" | "settings"
  | "search" | "bell" | "help" | "plus" | "chevronDown" | "chevronRight" | "chevronLeft" | "menu"
  | "close" | "more" | "download" | "upload" | "eye" | "eyeOff" | "check" | "edit" | "mail" | "phone"
  | "pin" | "briefcase" | "arrowRight" | "arrowLeft" | "trend" | "panel" | "user" | "logout" | "clock" | "sun" | "moon" | "palette" | "monitor";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  employeeId: string;
}

export interface Workspace {
  id: string;
  name: string;
}

export interface NavItem {
  label: string;
  path: string;
  icon: IconName;
  children?: { label: string; path: string }[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export type EmploymentStatus = "Active" | "On leave" | "Probation" | "Inactive";
export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Intern";
export type WorkArrangement = "Onsite" | "Hybrid" | "Remote";

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  departmentId: string;
  location: string;
  status: EmploymentStatus;
  joinDate: string;
  managerId: string | null;
  employmentType: EmploymentType;
  workArrangement: WorkArrangement;
  dateOfBirth: string;
  notes?: string;
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  status: "Active" | "Inactive";
  description: string;
}

export type AttendanceStatus = "Present" | "Late" | "Absent" | "On leave";

export interface AttendanceRecord {
  employeeId: string;
  date: string;
  firstIn: string | null;
  lastOut: string | null;
  hours: number;
  status: AttendanceStatus;
  punches: string[];
}

export interface Shift {
  id: string;
  name: string;
  start: string;
  end: string;
  breakMinutes: number;
  assigned: number;
  status: "Active" | "Inactive";
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  region: string;
  type: "Public" | "Company" | "Optional";
}

export type LeaveType = "Annual" | "Sick" | "Casual" | "Parental" | "Unpaid";
export type LeaveStatus = "Pending" | "Approved" | "Rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  from: string;
  to: string;
  days: number;
  submittedOn: string;
  status: LeaveStatus;
  reason: string;
  history: { at: string; by: string; action: string }[];
}

export interface LeaveBalance {
  employeeId: string;
  annual: { total: number; used: number };
  sick: { total: number; used: number };
  casual: { total: number; used: number };
}

export interface LeavePolicy {
  id: string;
  name: string;
  daysPerYear: number;
  carryForward: string;
  appliesTo: string;
  description: string;
}

export interface PayrollRun {
  id: string;
  period: string;
  employees: number;
  gross: number;
  deductions: number;
  net: number;
  status: "Draft" | "Scheduled" | "Processing" | "Completed";
}

export interface SalaryStructure {
  id: string;
  name: string;
  grade: string;
  employees: number;
  components: { label: string; percent: number }[];
}

export interface Payslip {
  id: string;
  employeeId: string;
  period: string;
  net: number;
  status: "Published" | "Draft";
}

export interface Job {
  id: string;
  title: string;
  departmentId: string;
  location: string;
  type: EmploymentType;
  applicants: number;
  status: "Open" | "Draft" | "On hold" | "Closed";
  postedOn: string;
}

export type CandidateStage = "Applied" | "Screening" | "Interview" | "Offer" | "Hired";

export interface Candidate {
  id: string;
  name: string;
  email: string;
  jobId: string;
  stage: CandidateStage;
  appliedOn: string;
  source: string;
  notes: string;
  activity: { at: string; text: string }[];
}

export interface Interview {
  id: string;
  candidateId: string;
  jobId: string;
  interviewerId: string;
  date: string;
  time: string;
  mode: "Video" | "Onsite" | "Phone";
  status: "Scheduled" | "Completed";
}

export type GoalStatus = "Not started" | "On track" | "At risk" | "Completed";

export interface Goal {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  dueDate: string;
  progress: number;
  status: GoalStatus;
  updates: { at: string; note: string; progress: number }[];
}

export interface Review {
  id: string;
  cycle: string;
  employeeId: string;
  reviewerId: string;
  dueDate: string;
  status: "Not started" | "In progress" | "Submitted" | "Completed";
}

export type DocumentCategory = "Contract" | "Policy" | "Identity" | "Tax" | "Certificate" | "Onboarding";

export interface HrDocument {
  id: string;
  name: string;
  employeeId: string | null;
  category: DocumentCategory;
  updatedOn: string;
  visibility: "HR only" | "Managers" | "Employee" | "Everyone";
  status: "Active" | "Expiring" | "Expired" | "Draft";
  expiry?: string;
  sizeKb: number;
}

export type EventCategory = "company" | "holiday" | "interview" | "birthday" | "leave";

export interface CalendarEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string;
  time?: string;
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  to?: string;
}

export interface ActivityItem {
  id: string;
  text: string;
  time: string;
  to?: string;
}

export interface ApprovalItem {
  id: string;
  kind: "Leave" | "Timesheet" | "Document";
  employeeId: string;
  summary: string;
  submittedOn: string;
  leaveRequestId?: string;
}

export type DashboardRange = "7d" | "30d" | "90d";

export interface DashboardData {
  kpis: { openPositions: number };
  attendanceTrend: Record<DashboardRange, { labels: string[]; present: number[]; absent: number[] }>;
  leaveDistribution: { label: string; value: number }[];
}

export interface ReportRow {
  date: string;
  department: string;
  values: (string | number)[];
}

export interface ReportDefinition {
  id: string;
  group: "People" | "Attendance" | "Leave" | "Payroll";
  title: string;
  description: string;
  valueColumns: string[];
  /** index of the value column used for the chart */
  chartColumn: number;
  rows: ReportRow[];
}

export interface SettingsDefaults {
  workspaceName: string;
  locale: string;
  timezone: string;
  dateFormat: string;
  density: "Comfortable" | "Compact";
  notifications: { id: string; label: string; description: string; enabled: boolean }[];
}

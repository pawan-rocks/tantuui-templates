/**
 * Single source of mock UI content for the TantuUI-HRMS template.
 * Illustrative sample data only: not real people, not persisted.
 * Pages copy these constants into React state (see app/providers/DemoData.tsx)
 * and never mutate the exports directly.
 *
 * Replace the contents of this file with your own data.ts; keep the exported names and types.
 */
import type {
  ActivityItem, AppNotification, ApprovalItem, AttendanceRecord, AttendanceStatus, CalendarEvent,
  Candidate, CurrentUser, DashboardData, Department, Employee, EmploymentStatus, EmploymentType,
  Goal, Holiday, HrDocument, Interview, Job, LeaveBalance, LeavePolicy, LeaveRequest,
  NavGroup, Payslip, PayrollRun, ReportDefinition, Review, SalaryStructure, SettingsDefaults,
  Shift, WorkArrangement, Workspace,
} from "../types";

/** The "current date" of the demo, so sample data stays stable over time. */
export const TODAY = "2026-12-16";

/** Deterministic pseudo-random number in [0, 1) so sample data is stable between reloads. */
const rand = (seed: number) => ((seed * 9301 + 49297) % 233280) / 233280;

function shiftDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/* Workspace, user, navigation                                         */
/* ------------------------------------------------------------------ */

export const currentUser: CurrentUser = {
  id: "user-1",
  name: "Ananya Krishnan",
  email: "alex.morgan@kaveri.example",
  role: "Head of People",
  employeeId: "EMP-1001",
};

export const workspaces: Workspace[] = [
  { id: "hq", name: "Kaveri Technologies" },
  { id: "south", name: "Kaveri South" },
  { id: "labs", name: "Kaveri Labs" },
];

export const navGroups: NavGroup[] = [
  { title: "Workspace", items: [{ label: "Overview", path: "/dashboard", icon: "overview" }] },
  {
    title: "People",
    items: [
      { label: "Employees", path: "/employees", icon: "people" },
      { label: "Departments", path: "/departments", icon: "department" },
      { label: "Organization", path: "/organization", icon: "org" },
    ],
  },
  {
    title: "Time",
    items: [
      { label: "Attendance", path: "/attendance", icon: "attendance" },
      { label: "Shifts", path: "/shifts", icon: "shift" },
      { label: "Holidays", path: "/holidays", icon: "holiday" },
    ],
  },
  {
    title: "People operations",
    items: [
      {
        label: "Leave", path: "/leave", icon: "leave",
        children: [
          { label: "Overview", path: "/leave" },
          { label: "Requests", path: "/leave/requests" },
          { label: "Balances", path: "/leave/balances" },
          { label: "Policies", path: "/leave/policies" },
        ],
      },
      {
        label: "Payroll", path: "/payroll", icon: "payroll",
        children: [
          { label: "Overview", path: "/payroll" },
          { label: "Salary structures", path: "/payroll/structures" },
          { label: "Payslips", path: "/payroll/payslips" },
        ],
      },
      {
        label: "Recruitment", path: "/recruitment", icon: "recruitment",
        children: [
          { label: "Jobs", path: "/recruitment/jobs" },
          { label: "Candidates", path: "/recruitment/candidates" },
          { label: "Interviews", path: "/recruitment/interviews" },
        ],
      },
      {
        label: "Performance", path: "/performance", icon: "performance",
        children: [
          { label: "Goals", path: "/performance/goals" },
          { label: "Reviews", path: "/performance/reviews" },
        ],
      },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Documents", path: "/documents", icon: "documents" },
      { label: "Calendar", path: "/calendar", icon: "calendar" },
      { label: "Reports", path: "/reports", icon: "reports" },
    ],
  },
  { title: "Settings", items: [{ label: "Settings", path: "/settings", icon: "settings" }] },
];

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

export const locations = ["Mumbai", "Pune", "Bengaluru", "Hyderabad", "Remote"];
export const employmentStatuses: EmploymentStatus[] = ["Active", "On leave", "Probation", "Inactive"];
export const employmentTypes: EmploymentType[] = ["Full-time", "Part-time", "Contract", "Intern"];
export const workArrangements: WorkArrangement[] = ["Onsite", "Hybrid", "Remote"];

export const designations = [
  "Chief Executive Officer", "Head of People", "VP Engineering", "VP Product", "Head of Design",
  "Finance Director", "Sales Director", "Operations Manager", "Support Lead", "Senior Software Engineer",
  "Software Engineer", "Frontend Engineer", "QA Engineer", "Product Manager", "Product Designer",
  "UX Researcher", "HR Business Partner", "Recruiter", "Financial Analyst", "Account Executive",
  "Sales Development Rep", "Operations Analyst", "Support Specialist",
];

export const departments: Department[] = [
  { id: "d-exec", name: "Executive", headId: "EMP-1000", status: "Active", description: "Company leadership and strategy" },
  { id: "d-hr", name: "People & Culture", headId: "EMP-1001", status: "Active", description: "Hiring, engagement and HR operations" },
  { id: "d-eng", name: "Engineering", headId: "EMP-1002", status: "Active", description: "Product engineering and quality" },
  { id: "d-prod", name: "Product", headId: "EMP-1003", status: "Active", description: "Product management and roadmap" },
  { id: "d-des", name: "Design", headId: "EMP-1004", status: "Active", description: "Product design and research" },
  { id: "d-fin", name: "Finance", headId: "EMP-1005", status: "Active", description: "Accounting, budgeting and payroll" },
  { id: "d-sales", name: "Sales", headId: "EMP-1006", status: "Active", description: "New business and accounts" },
  { id: "d-ops", name: "Operations", headId: "EMP-1007", status: "Active", description: "Facilities, vendors and processes" },
  { id: "d-sup", name: "Customer Support", headId: "EMP-1008", status: "Inactive", description: "Customer care (restructuring)" },
];

type EmployeeRow = [
  num: number, first: string, last: string, designation: string, dept: string, location: string,
  status: EmploymentStatus, joined: string, manager: number | null, type: EmploymentType,
  arrangement: WorkArrangement, dob: string,
];

const employeeRows: EmployeeRow[] = [
  [1000, "Vikram", "Malhotra", "Chief Executive Officer", "d-exec", "Mumbai", "Active", "2018-03-01", null, "Full-time", "Onsite", "1976-02-14"],
  [1001, "Ananya", "Krishnan", "Head of People", "d-hr", "Mumbai", "Active", "2019-06-10", 1000, "Full-time", "Hybrid", "1984-07-22"],
  [1002, "Priya", "Sharma", "VP Engineering", "d-eng", "Bengaluru", "Active", "2019-01-14", 1000, "Full-time", "Hybrid", "1982-11-03"],
  [1003, "Arjun", "Kapoor", "VP Product", "d-prod", "Hyderabad", "Active", "2019-09-02", 1000, "Full-time", "Hybrid", "1983-04-19"],
  [1004, "Kavya", "Nair", "Head of Design", "d-des", "Remote", "Active", "2020-02-17", 1003, "Full-time", "Remote", "1987-12-30"],
  [1005, "Rohan", "Deshmukh", "Finance Director", "d-fin", "Mumbai", "Active", "2018-11-05", 1000, "Full-time", "Onsite", "1979-09-08"],
  [1006, "Aisha", "Khan", "Sales Director", "d-sales", "Pune", "Active", "2020-05-25", 1000, "Full-time", "Hybrid", "1985-01-27"],
  [1007, "Sanjay", "Patel", "Operations Manager", "d-ops", "Pune", "Active", "2021-01-11", 1000, "Full-time", "Onsite", "1988-06-12"],
  [1008, "Meera", "Iyer", "Support Lead", "d-sup", "Bengaluru", "Active", "2021-03-08", 1007, "Full-time", "Onsite", "1989-08-05"],
  [1009, "Rahul", "Verma", "Senior Software Engineer", "d-eng", "Bengaluru", "Active", "2020-08-03", 1002, "Full-time", "Hybrid", "1990-12-18"],
  [1010, "Ishita", "Banerjee", "Software Engineer", "d-eng", "Remote", "Active", "2022-04-18", 1009, "Full-time", "Remote", "1994-12-20"],
  [1011, "Aditya", "Joshi", "Software Engineer", "d-eng", "Hyderabad", "On leave", "2022-07-11", 1009, "Full-time", "Hybrid", "1993-03-15"],
  [1012, "Fatima", "Sheikh", "QA Engineer", "d-eng", "Bengaluru", "Active", "2023-01-23", 1002, "Full-time", "Onsite", "1995-05-09"],
  [1013, "Karthik", "Subramanian", "Product Manager", "d-prod", "Hyderabad", "Active", "2021-10-04", 1003, "Full-time", "Hybrid", "1991-10-26"],
  [1014, "Neha", "Gupta", "Product Designer", "d-des", "Remote", "Active", "2022-09-12", 1004, "Full-time", "Remote", "1992-12-28"],
  [1015, "Siddharth", "Rao", "UX Researcher", "d-des", "Remote", "Probation", "2026-09-14", 1004, "Contract", "Remote", "1996-02-02"],
  [1016, "Pooja", "Mishra", "HR Business Partner", "d-hr", "Mumbai", "Active", "2021-05-17", 1001, "Full-time", "Hybrid", "1990-04-14"],
  [1017, "Manish", "Tiwari", "Recruiter", "d-hr", "Pune", "Active", "2023-03-06", 1001, "Full-time", "Hybrid", "1993-09-23"],
  [1018, "Divya", "Reddy", "Financial Analyst", "d-fin", "Mumbai", "Active", "2022-02-14", 1005, "Full-time", "Hybrid", "1994-01-11"],
  [1019, "Imran", "Qureshi", "Account Executive", "d-sales", "Pune", "Active", "2023-06-19", 1006, "Full-time", "Hybrid", "1992-07-30"],
  [1020, "Simran", "Kaur", "Sales Development Rep", "d-sales", "Pune", "Probation", "2026-10-05", 1006, "Full-time", "Onsite", "1998-03-21"],
  [1021, "Harsh", "Vardhan", "Operations Analyst", "d-ops", "Pune", "Active", "2022-11-21", 1007, "Part-time", "Onsite", "1995-11-17"],
  [1022, "Zoya", "Ansari", "Support Specialist", "d-sup", "Bengaluru", "Active", "2024-01-15", 1008, "Full-time", "Onsite", "1997-01-05"],
  [1023, "Kabir", "Mehta", "Support Specialist", "d-sup", "Bengaluru", "Inactive", "2022-05-09", 1008, "Full-time", "Onsite", "1991-06-28"],
  [1024, "Tanvi", "Kulkarni", "Frontend Engineer", "d-eng", "Remote", "Active", "2024-04-22", 1009, "Full-time", "Remote", "1996-09-14"],
];

export const employees: Employee[] = employeeRows.map(
  ([num, firstName, lastName, designation, departmentId, location, status, joinDate, manager, employmentType, workArrangement, dateOfBirth]) => ({
    id: `EMP-${num}`,
    firstName,
    lastName,
    email: `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z.]/g, "") + "@kaveri.example",
    phone: `+91 98765 43${String(num % 100).padStart(2, "0")}`,
    designation,
    departmentId,
    location,
    status,
    joinDate,
    managerId: manager === null ? null : `EMP-${manager}`,
    employmentType,
    workArrangement,
    dateOfBirth,
  }),
);

/* ------------------------------------------------------------------ */
/* Time: attendance, shifts, holidays                                  */
/* ------------------------------------------------------------------ */

function buildAttendance(): Record<string, AttendanceRecord[]> {
  const byDate: Record<string, AttendanceRecord[]> = {};
  for (let offset = 0; offset < 10; offset++) {
    const date = shiftDate(TODAY, -offset);
    byDate[date] = employees
      .filter((e) => e.status !== "Inactive")
      .map((e, i): AttendanceRecord => {
        const r = rand(offset * 37 + i * 11 + 3);
        let status: AttendanceStatus = "Present";
        if (e.status === "On leave" || r > 0.96) status = "On leave";
        else if (r > 0.9) status = "Absent";
        else if (r > 0.78) status = "Late";
        if (status === "Absent" || status === "On leave") {
          return { employeeId: e.id, date, firstIn: null, lastOut: null, hours: 0, status, punches: [] };
        }
        const inMin = (status === "Late" ? 9 * 60 + 20 : 8 * 60 + 40) + Math.floor(rand(i + offset) * 25);
        const hours = Math.round((7.5 + rand(i * 5 + offset) * 2) * 10) / 10;
        const outMin = inMin + Math.round(hours * 60);
        const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
        return {
          employeeId: e.id, date, firstIn: fmt(inMin), lastOut: fmt(outMin), hours, status,
          punches: [fmt(inMin), fmt(inMin + 240), fmt(inMin + 285), fmt(outMin)],
        };
      });
  }
  return byDate;
}

export const attendanceByDate: Record<string, AttendanceRecord[]> = buildAttendance();

export const shifts: Shift[] = [
  { id: "sh-1", name: "General", start: "09:00", end: "18:00", breakMinutes: 60, assigned: 142, status: "Active" },
  { id: "sh-2", name: "Early", start: "07:00", end: "16:00", breakMinutes: 45, assigned: 36, status: "Active" },
  { id: "sh-3", name: "Late", start: "13:00", end: "22:00", breakMinutes: 60, assigned: 48, status: "Active" },
  { id: "sh-4", name: "Weekend cover", start: "10:00", end: "16:00", breakMinutes: 30, assigned: 22, status: "Inactive" },
];

export const holidays: Holiday[] = [
  { id: "h-1", name: "New Year's Day", date: "2026-01-01", region: "All regions", type: "Optional" },
  { id: "h-2", name: "Republic Day", date: "2026-01-26", region: "All regions", type: "Public" },
  { id: "h-3", name: "Holi", date: "2026-03-04", region: "All regions", type: "Public" },
  { id: "h-4", name: "Eid ul-Fitr", date: "2026-03-21", region: "All regions", type: "Public" },
  { id: "h-5", name: "Good Friday", date: "2026-04-03", region: "Mumbai", type: "Optional" },
  { id: "h-6", name: "Maharashtra Day", date: "2026-05-01", region: "Mumbai", type: "Public" },
  { id: "h-7", name: "Independence Day", date: "2026-08-15", region: "All regions", type: "Public" },
  { id: "h-8", name: "Ganesh Chaturthi", date: "2026-09-14", region: "Mumbai", type: "Public" },
  { id: "h-9", name: "Gandhi Jayanti", date: "2026-10-02", region: "All regions", type: "Public" },
  { id: "h-10", name: "Dussehra", date: "2026-10-20", region: "All regions", type: "Public" },
  { id: "h-11", name: "Diwali", date: "2026-11-08", region: "All regions", type: "Public" },
  { id: "h-12", name: "Kaveri Founders' Day", date: "2026-11-20", region: "All regions", type: "Company" },
  { id: "h-13", name: "Christmas Day", date: "2026-12-25", region: "All regions", type: "Public" },
  { id: "h-14", name: "Year-end shutdown", date: "2026-12-31", region: "All regions", type: "Company" },
];

/* ------------------------------------------------------------------ */
/* Leave                                                               */
/* ------------------------------------------------------------------ */

export const leaveRequests: LeaveRequest[] = [
  { id: "lv-1", employeeId: "EMP-1010", type: "Annual", from: "2026-12-22", to: "2026-12-31", days: 7, submittedOn: "2026-12-10", status: "Pending", reason: "Family trip over the holidays.", history: [{ at: "2026-12-10", by: "Ishita Banerjee", action: "Submitted request" }] },
  { id: "lv-2", employeeId: "EMP-1012", type: "Sick", from: "2026-12-17", to: "2026-12-18", days: 2, submittedOn: "2026-12-15", status: "Pending", reason: "Recovering from flu.", history: [{ at: "2026-12-15", by: "Fatima Sheikh", action: "Submitted request" }] },
  { id: "lv-3", employeeId: "EMP-1019", type: "Casual", from: "2026-12-21", to: "2026-12-21", days: 1, submittedOn: "2026-12-14", status: "Pending", reason: "Personal errand.", history: [{ at: "2026-12-14", by: "Imran Qureshi", action: "Submitted request" }] },
  { id: "lv-4", employeeId: "EMP-1011", type: "Parental", from: "2026-12-01", to: "2027-01-12", days: 30, submittedOn: "2026-11-02", status: "Approved", reason: "Parental leave after birth of child.", history: [{ at: "2026-11-02", by: "Aditya Joshi", action: "Submitted request" }, { at: "2026-11-03", by: "Priya Sharma", action: "Approved" }] },
  { id: "lv-5", employeeId: "EMP-1014", type: "Annual", from: "2026-12-14", to: "2026-12-16", days: 3, submittedOn: "2026-12-02", status: "Approved", reason: "Short break.", history: [{ at: "2026-12-02", by: "Neha Gupta", action: "Submitted request" }, { at: "2026-12-03", by: "Kavya Nair", action: "Approved" }] },
  { id: "lv-6", employeeId: "EMP-1018", type: "Annual", from: "2026-11-23", to: "2026-11-27", days: 5, submittedOn: "2026-11-05", status: "Approved", reason: "Travel.", history: [{ at: "2026-11-05", by: "Divya Reddy", action: "Submitted request" }, { at: "2026-11-06", by: "Rohan Deshmukh", action: "Approved" }] },
  { id: "lv-7", employeeId: "EMP-1021", type: "Unpaid", from: "2026-12-07", to: "2026-12-11", days: 5, submittedOn: "2026-11-25", status: "Rejected", reason: "Extended personal trip.", history: [{ at: "2026-11-25", by: "Harsh Vardhan", action: "Submitted request" }, { at: "2026-11-27", by: "Sanjay Patel", action: "Rejected: peak workload" }] },
  { id: "lv-8", employeeId: "EMP-1024", type: "Casual", from: "2026-12-18", to: "2026-12-18", days: 1, submittedOn: "2026-12-12", status: "Approved", reason: "Moving house.", history: [{ at: "2026-12-12", by: "Tanvi Kulkarni", action: "Submitted request" }, { at: "2026-12-13", by: "Rahul Verma", action: "Approved" }] },
  { id: "lv-9", employeeId: "EMP-1016", type: "Annual", from: "2027-01-04", to: "2027-01-08", days: 5, submittedOn: "2026-12-11", status: "Pending", reason: "New year holiday.", history: [{ at: "2026-12-11", by: "Pooja Mishra", action: "Submitted request" }] },
  { id: "lv-10", employeeId: "EMP-1022", type: "Sick", from: "2026-12-09", to: "2026-12-09", days: 1, submittedOn: "2026-12-09", status: "Approved", reason: "Doctor appointment.", history: [{ at: "2026-12-09", by: "Zoya Ansari", action: "Submitted request" }, { at: "2026-12-09", by: "Meera Iyer", action: "Approved" }] },
];

export const leaveBalances: LeaveBalance[] = employees
  .filter((e) => e.status !== "Inactive")
  .map((e, i) => ({
    employeeId: e.id,
    annual: { total: 24, used: Math.floor(rand(i + 5) * 18) },
    sick: { total: 10, used: Math.floor(rand(i + 9) * 6) },
    casual: { total: 6, used: Math.floor(rand(i + 13) * 5) },
  }));

export const leavePolicies: LeavePolicy[] = [
  { id: "lp-1", name: "Annual leave", daysPerYear: 24, carryForward: "Up to 5 days", appliesTo: "Full-time", description: "Paid time off accrued monthly. Requires manager approval." },
  { id: "lp-2", name: "Sick leave", daysPerYear: 10, carryForward: "None", appliesTo: "All employees", description: "Medical certificate needed for absences longer than 2 days." },
  { id: "lp-3", name: "Casual leave", daysPerYear: 6, carryForward: "None", appliesTo: "All employees", description: "Short-notice personal time, maximum 2 consecutive days." },
  { id: "lp-4", name: "Parental leave", daysPerYear: 30, carryForward: "None", appliesTo: "Full-time", description: "Available to all parents following birth or adoption." },
];

/* ------------------------------------------------------------------ */
/* Payroll (illustrative figures only)                                 */
/* ------------------------------------------------------------------ */

export const payrollPeriods = ["Dec 2026", "Nov 2026", "Oct 2026", "Sep 2026", "Aug 2026", "Jul 2026"];

export const payrollRuns: PayrollRun[] = [
  { id: "pr-6", period: "Dec 2026", employees: 24, gross: 17168000, deductions: 3856800, net: 13311200, status: "Draft" },
  { id: "pr-5", period: "Nov 2026", employees: 24, gross: 16984000, deductions: 3806400, net: 13177600, status: "Completed" },
  { id: "pr-4", period: "Oct 2026", employees: 23, gross: 16712000, deductions: 3752800, net: 12959200, status: "Completed" },
  { id: "pr-3", period: "Sep 2026", employees: 22, gross: 16112000, deductions: 3609600, net: 12502400, status: "Completed" },
  { id: "pr-2", period: "Aug 2026", employees: 22, gross: 16064000, deductions: 3600800, net: 12463200, status: "Completed" },
  { id: "pr-1", period: "Jul 2026", employees: 22, gross: 15968000, deductions: 3580800, net: 12387200, status: "Completed" },
];

export const salaryStructures: SalaryStructure[] = [
  { id: "ss-1", name: "Leadership", grade: "L5+", employees: 7, components: [{ label: "Basic", percent: 50 }, { label: "HRA", percent: 20 }, { label: "Variable pay", percent: 20 }, { label: "Special allowance", percent: 10 }] },
  { id: "ss-2", name: "Senior IC", grade: "L3-L4", employees: 6, components: [{ label: "Basic", percent: 55 }, { label: "HRA", percent: 20 }, { label: "Variable pay", percent: 15 }, { label: "Special allowance", percent: 10 }] },
  { id: "ss-3", name: "Professional", grade: "L2", employees: 8, components: [{ label: "Basic", percent: 60 }, { label: "HRA", percent: 20 }, { label: "Variable pay", percent: 10 }, { label: "Special allowance", percent: 10 }] },
  { id: "ss-4", name: "Associate", grade: "L1", employees: 3, components: [{ label: "Basic", percent: 65 }, { label: "HRA", percent: 20 }, { label: "Special allowance", percent: 15 }] },
];

export const payslips: Payslip[] = employees
  .filter((e) => e.status !== "Inactive")
  .slice(0, 14)
  .map((e, i) => ({
    id: `ps-${i + 1}`,
    employeeId: e.id,
    period: i % 5 === 4 ? "Oct 2026" : "Nov 2026",
    net: 38000 + Math.round(rand(i + 21) * 92000),
    status: "Published" as const,
  }));

/* ------------------------------------------------------------------ */
/* Recruitment                                                         */
/* ------------------------------------------------------------------ */

export const jobs: Job[] = [
  { id: "job-1", title: "Senior Frontend Engineer", departmentId: "d-eng", location: "Remote", type: "Full-time", applicants: 38, status: "Open", postedOn: "2026-11-02" },
  { id: "job-2", title: "Product Designer", departmentId: "d-des", location: "Pune", type: "Full-time", applicants: 24, status: "Open", postedOn: "2026-11-15" },
  { id: "job-3", title: "Account Executive", departmentId: "d-sales", location: "Mumbai", type: "Full-time", applicants: 17, status: "Open", postedOn: "2026-11-28" },
  { id: "job-4", title: "Payroll Specialist", departmentId: "d-fin", location: "Bengaluru", type: "Contract", applicants: 9, status: "On hold", postedOn: "2026-10-12" },
  { id: "job-5", title: "People Operations Intern", departmentId: "d-hr", location: "Mumbai", type: "Intern", applicants: 41, status: "Draft", postedOn: "2026-12-10" },
  { id: "job-6", title: "QA Engineer", departmentId: "d-eng", location: "Bengaluru", type: "Full-time", applicants: 26, status: "Closed", postedOn: "2026-08-20" },
];

export const candidateStages = ["Applied", "Screening", "Interview", "Offer", "Hired"] as const;

export const candidates: Candidate[] = [
  { id: "cd-1", name: "Aarav Patel", email: "aarav.patel@mail.example", jobId: "job-1", stage: "Interview", appliedOn: "2026-11-20", source: "Referral", notes: "Strong React and TypeScript background.", activity: [{ at: "2026-11-20", text: "Applied via referral" }, { at: "2026-11-24", text: "Passed phone screening" }, { at: "2026-12-10", text: "Technical interview scheduled" }] },
  { id: "cd-2", name: "Sneha Pillai", email: "lena.fischer@mail.example", jobId: "job-2", stage: "Screening", appliedOn: "2026-12-01", source: "LinkedIn", notes: "Portfolio focused on B2B SaaS.", activity: [{ at: "2026-12-01", text: "Applied on LinkedIn" }] },
  { id: "cd-3", name: "Rajat Saxena", email: "mateo.garcia@mail.example", jobId: "job-1", stage: "Applied", appliedOn: "2026-12-12", source: "Careers page", notes: "", activity: [{ at: "2026-12-12", text: "Applied on careers page" }] },
  { id: "cd-4", name: "Aditi Chauhan", email: "yuki.tanaka@mail.example", jobId: "job-2", stage: "Offer", appliedOn: "2026-10-28", source: "Referral", notes: "Excellent case-study presentation.", activity: [{ at: "2026-10-28", text: "Applied" }, { at: "2026-11-12", text: "Final interview completed" }, { at: "2026-12-08", text: "Offer drafted" }] },
  { id: "cd-5", name: "Nikhil Bhatia", email: "sara.johansson@mail.example", jobId: "job-3", stage: "Interview", appliedOn: "2026-12-03", source: "LinkedIn", notes: "5 years in enterprise sales.", activity: [{ at: "2026-12-03", text: "Applied" }, { at: "2026-12-09", text: "First interview scheduled" }] },
  { id: "cd-6", name: "Farhan Mirza", email: "ibrahim.yusuf@mail.example", jobId: "job-3", stage: "Applied", appliedOn: "2026-12-13", source: "Job board", notes: "", activity: [{ at: "2026-12-13", text: "Applied via job board" }] },
  { id: "cd-7", name: "Gaurav Sinha", email: "chen.wei@mail.example", jobId: "job-1", stage: "Screening", appliedOn: "2026-12-05", source: "Careers page", notes: "Open-source contributor.", activity: [{ at: "2026-12-05", text: "Applied" }, { at: "2026-12-11", text: "Screening call booked" }] },
  { id: "cd-8", name: "Priyanka Rao", email: "priyanka.rao@mail.example", jobId: "job-4", stage: "Screening", appliedOn: "2026-10-22", source: "Referral", notes: "Role currently on hold.", activity: [{ at: "2026-10-22", text: "Applied" }] },
  { id: "cd-9", name: "Amit Choudhury", email: "daniel.okafor@mail.example", jobId: "job-6", stage: "Hired", appliedOn: "2026-08-30", source: "Job board", notes: "Joined as QA Engineer.", activity: [{ at: "2026-08-30", text: "Applied" }, { at: "2026-09-25", text: "Offer accepted" }, { at: "2026-10-12", text: "Marked as hired" }] },
  { id: "cd-10", name: "Lakshmi Menon", email: "emma.dubois@mail.example", jobId: "job-2", stage: "Interview", appliedOn: "2026-11-30", source: "Referral", notes: "Interview panel includes Kavya Nair.", activity: [{ at: "2026-11-30", text: "Applied" }, { at: "2026-12-14", text: "Panel interview scheduled" }] },
  { id: "cd-11", name: "Varun Agarwal", email: "kofi.mensah@mail.example", jobId: "job-1", stage: "Applied", appliedOn: "2026-12-14", source: "LinkedIn", notes: "", activity: [{ at: "2026-12-14", text: "Applied" }] },
  { id: "cd-12", name: "Ananya Das", email: "ananya.das@mail.example", jobId: "job-3", stage: "Screening", appliedOn: "2026-12-07", source: "Referral", notes: "", activity: [{ at: "2026-12-07", text: "Applied" }, { at: "2026-12-12", text: "Intro call completed" }] },
];

export const interviews: Interview[] = [
  { id: "iv-1", candidateId: "cd-1", jobId: "job-1", interviewerId: "EMP-1009", date: "2026-12-17", time: "10:00", mode: "Video", status: "Scheduled" },
  { id: "iv-2", candidateId: "cd-5", jobId: "job-3", interviewerId: "EMP-1006", date: "2026-12-17", time: "15:30", mode: "Video", status: "Scheduled" },
  { id: "iv-3", candidateId: "cd-10", jobId: "job-2", interviewerId: "EMP-1004", date: "2026-12-18", time: "11:00", mode: "Onsite", status: "Scheduled" },
  { id: "iv-4", candidateId: "cd-7", jobId: "job-1", interviewerId: "EMP-1017", date: "2026-12-21", time: "14:00", mode: "Phone", status: "Scheduled" },
  { id: "iv-5", candidateId: "cd-4", jobId: "job-2", interviewerId: "EMP-1004", date: "2026-11-12", time: "13:00", mode: "Onsite", status: "Completed" },
  { id: "iv-6", candidateId: "cd-9", jobId: "job-6", interviewerId: "EMP-1012", date: "2026-09-18", time: "16:00", mode: "Video", status: "Completed" },
];

/* ------------------------------------------------------------------ */
/* Performance                                                         */
/* ------------------------------------------------------------------ */

export const goals: Goal[] = [
  { id: "g-1", title: "Reduce onboarding time to 5 days", description: "Streamline paperwork and provisioning for new hires.", ownerId: "EMP-1016", dueDate: "2027-03-31", progress: 45, status: "On track", updates: [{ at: "2026-11-30", note: "Mapped current onboarding steps.", progress: 25 }, { at: "2026-12-12", note: "Automated account provisioning checklist.", progress: 45 }] },
  { id: "g-2", title: "Ship employee self-service v2", description: "Release redesigned self-service flows.", ownerId: "EMP-1013", dueDate: "2027-02-15", progress: 70, status: "On track", updates: [{ at: "2026-12-05", note: "Beta released to 20 employees.", progress: 70 }] },
  { id: "g-3", title: "Raise test coverage to 85%", description: "Increase automated test coverage across core services.", ownerId: "EMP-1012", dueDate: "2026-12-31", progress: 62, status: "At risk", updates: [{ at: "2026-12-10", note: "Coverage at 74%; backlog of flaky tests.", progress: 62 }] },
  { id: "g-4", title: "Close Q4 enterprise pipeline", description: "Reach 120% of quarterly target.", ownerId: "EMP-1006", dueDate: "2026-12-31", progress: 88, status: "On track", updates: [{ at: "2026-12-14", note: "Two deals in legal review.", progress: 88 }] },
  { id: "g-5", title: "Publish design system v1", description: "Document tokens and component usage.", ownerId: "EMP-1004", dueDate: "2026-10-31", progress: 100, status: "Completed", updates: [{ at: "2026-10-28", note: "Published to the team wiki.", progress: 100 }] },
  { id: "g-6", title: "Reduce first-response time to 2 hours", description: "Improve support responsiveness.", ownerId: "EMP-1008", dueDate: "2027-01-31", progress: 30, status: "At risk", updates: [{ at: "2026-12-01", note: "Staffing gaps after restructuring.", progress: 30 }] },
  { id: "g-7", title: "Automate monthly close", description: "Cut manual reconciliation effort by half.", ownerId: "EMP-1018", dueDate: "2027-04-30", progress: 0, status: "Not started", updates: [] },
  { id: "g-8", title: "Launch mentorship programme", description: "Pair 30 employees with mentors.", ownerId: "EMP-1001", dueDate: "2027-02-28", progress: 55, status: "On track", updates: [{ at: "2026-12-09", note: "18 pairs confirmed.", progress: 55 }] },
];

export const reviews: Review[] = [
  { id: "rv-1", cycle: "H2 2026", employeeId: "EMP-1009", reviewerId: "EMP-1002", dueDate: "2026-12-20", status: "In progress" },
  { id: "rv-2", cycle: "H2 2026", employeeId: "EMP-1010", reviewerId: "EMP-1009", dueDate: "2026-12-20", status: "Not started" },
  { id: "rv-3", cycle: "H2 2026", employeeId: "EMP-1013", reviewerId: "EMP-1003", dueDate: "2026-12-18", status: "Submitted" },
  { id: "rv-4", cycle: "H2 2026", employeeId: "EMP-1014", reviewerId: "EMP-1004", dueDate: "2026-12-18", status: "Completed" },
  { id: "rv-5", cycle: "H2 2026", employeeId: "EMP-1018", reviewerId: "EMP-1005", dueDate: "2026-12-22", status: "In progress" },
  { id: "rv-6", cycle: "H2 2026", employeeId: "EMP-1019", reviewerId: "EMP-1006", dueDate: "2026-12-22", status: "Not started" },
  { id: "rv-7", cycle: "H1 2026", employeeId: "EMP-1012", reviewerId: "EMP-1002", dueDate: "2026-06-30", status: "Completed" },
  { id: "rv-8", cycle: "H1 2026", employeeId: "EMP-1021", reviewerId: "EMP-1007", dueDate: "2026-06-30", status: "Completed" },
];

/* ------------------------------------------------------------------ */
/* Documents, calendar, notifications, activity                        */
/* ------------------------------------------------------------------ */

export const documentCategories = ["Contract", "Policy", "Identity", "Tax", "Certificate", "Onboarding"] as const;

export const documents: HrDocument[] = [
  { id: "doc-1", name: "Employee handbook 2026.pdf", employeeId: null, category: "Policy", updatedOn: "2026-01-12", visibility: "Everyone", status: "Active", sizeKb: 2480 },
  { id: "doc-2", name: "Employment contract - Ishita Banerjee.pdf", employeeId: "EMP-1010", category: "Contract", updatedOn: "2022-04-10", visibility: "HR only", status: "Active", sizeKb: 312 },
  { id: "doc-3", name: "Passport - Siddharth Rao.pdf", employeeId: "EMP-1015", category: "Identity", updatedOn: "2026-09-10", visibility: "HR only", status: "Expiring", expiry: "2027-01-15", sizeKb: 540 },
  { id: "doc-4", name: "Form 16 FY26 - Rahul Verma.pdf", employeeId: "EMP-1009", category: "Tax", updatedOn: "2026-04-05", visibility: "Employee", status: "Active", sizeKb: 188 },
  { id: "doc-5", name: "Remote work policy.pdf", employeeId: null, category: "Policy", updatedOn: "2026-06-01", visibility: "Everyone", status: "Active", sizeKb: 420 },
  { id: "doc-6", name: "First aid certificate - Sanjay Patel.pdf", employeeId: "EMP-1007", category: "Certificate", updatedOn: "2024-12-20", visibility: "Managers", status: "Expired", expiry: "2026-12-01", sizeKb: 96 },
  { id: "doc-7", name: "Onboarding checklist - Simran Kaur.pdf", employeeId: "EMP-1020", category: "Onboarding", updatedOn: "2026-10-05", visibility: "Employee", status: "Active", sizeKb: 74 },
  { id: "doc-8", name: "Code of conduct.pdf", employeeId: null, category: "Policy", updatedOn: "2025-11-18", visibility: "Everyone", status: "Active", sizeKb: 610 },
  { id: "doc-9", name: "Contract amendment - Draft.pdf", employeeId: "EMP-1013", category: "Contract", updatedOn: "2026-12-11", visibility: "HR only", status: "Draft", sizeKb: 150 },
  { id: "doc-10", name: "Safety training certificate - Meera Iyer.pdf", employeeId: "EMP-1008", category: "Certificate", updatedOn: "2026-02-14", visibility: "Managers", status: "Expiring", expiry: "2027-02-14", sizeKb: 112 },
];

export const calendarEvents: CalendarEvent[] = [
  { id: "ev-1", title: "Quarterly town hall", category: "company", date: "2026-12-17", time: "16:00", description: "Company update and Q1 priorities." },
  { id: "ev-2", title: "Interview: Aarav Patel", category: "interview", date: "2026-12-17", time: "10:00", description: "Senior Frontend Engineer, technical round." },
  { id: "ev-3", title: "Interview: Nikhil Bhatia", category: "interview", date: "2026-12-17", time: "15:30", description: "Account Executive, first interview." },
  { id: "ev-4", title: "Rahul Verma's birthday", category: "birthday", date: "2026-12-18", description: "Send wishes from the team." },
  { id: "ev-5", title: "Ishita Banerjee's birthday", category: "birthday", date: "2026-12-20", description: "Send wishes from the team." },
  { id: "ev-6", title: "Diwali celebration", category: "company", date: "2026-12-19", time: "18:00", description: "Festive get-together at the Mumbai office." },
  { id: "ev-7", title: "Ishita Banerjee on leave", category: "leave", date: "2026-12-22", description: "Annual leave until 31 Dec." },
  { id: "ev-8", title: "Christmas Eve", category: "holiday", date: "2026-12-24", description: "Optional holiday." },
  { id: "ev-9", title: "Christmas Day", category: "holiday", date: "2026-12-25", description: "Public holiday." },
  { id: "ev-10", title: "Neha Gupta's birthday", category: "birthday", date: "2026-12-28", description: "Send wishes from the team." },
  { id: "ev-11", title: "Interview: Lakshmi Menon", category: "interview", date: "2026-12-18", time: "11:00", description: "Product Designer, panel interview." },
  { id: "ev-12", title: "Performance review deadline", category: "company", date: "2026-12-22", description: "H2 2026 reviews are due." },
  { id: "ev-13", title: "Year-end shutdown", category: "holiday", date: "2026-12-31", description: "Offices closed." },
  { id: "ev-14", title: "Insurance enrolment opens", category: "company", date: "2027-01-05", time: "09:00", description: "Group health insurance enrolment for FY 2026-27." },
];

export const notifications: AppNotification[] = [
  { id: "n-1", title: "Leave request", body: "Fatima Sheikh requested 2 days of sick leave.", time: "2026-12-15T16:20:00", read: false, to: "/leave/requests" },
  { id: "n-2", title: "Interview today", body: "Technical interview with Aarav Patel is tomorrow at 10:00.", time: "2026-12-15T12:00:00", read: false, to: "/recruitment/interviews" },
  { id: "n-3", title: "Document expiring", body: "Passport for Siddharth Rao expires on 15 Jan.", time: "2026-12-14T09:30:00", read: false, to: "/documents" },
  { id: "n-4", title: "Payroll draft ready", body: "December payroll draft is ready for review.", time: "2026-12-13T17:45:00", read: true, to: "/payroll" },
  { id: "n-5", title: "Review cycle", body: "H2 2026 performance reviews are due on 20 Dec.", time: "2026-12-12T08:00:00", read: true, to: "/performance/reviews" },
];

export const activities: ActivityItem[] = [
  { id: "a-1", text: "Fatima Sheikh submitted a sick leave request", time: "2026-12-15T16:20:00", to: "/leave/requests" },
  { id: "a-2", text: "Simran Kaur completed onboarding checklist", time: "2026-12-15T11:05:00", to: "/employees/EMP-1020" },
  { id: "a-3", text: "Aditi Chauhan moved to Offer stage", time: "2026-12-14T15:40:00", to: "/recruitment/candidates" },
  { id: "a-4", text: "Imran Qureshi requested casual leave", time: "2026-12-14T10:15:00", to: "/leave/requests" },
  { id: "a-5", text: "Employee handbook 2026 was updated", time: "2026-12-12T09:00:00", to: "/documents" },
  { id: "a-6", text: "Rahul Verma updated goal progress", time: "2026-12-11T14:30:00", to: "/performance/goals" },
];

export const approvals: ApprovalItem[] = [
  { id: "ap-1", kind: "Leave", employeeId: "EMP-1010", summary: "Annual leave, 22-31 Dec (7 days)", submittedOn: "2026-12-10", leaveRequestId: "lv-1" },
  { id: "ap-2", kind: "Leave", employeeId: "EMP-1012", summary: "Sick leave, 17-18 Dec (2 days)", submittedOn: "2026-12-15", leaveRequestId: "lv-2" },
  { id: "ap-3", kind: "Leave", employeeId: "EMP-1019", summary: "Casual leave, 21 Dec (1 day)", submittedOn: "2026-12-14", leaveRequestId: "lv-3" },
  { id: "ap-4", kind: "Document", employeeId: "EMP-1013", summary: "Contract amendment awaiting sign-off", submittedOn: "2026-12-11" },
  { id: "ap-5", kind: "Timesheet", employeeId: "EMP-1021", summary: "Timesheet for week of 7 Dec", submittedOn: "2026-12-13" },
];

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export const dashboard: DashboardData = {
  kpis: { openPositions: jobs.filter((j) => j.status === "Open").length },
  attendanceTrend: {
    "7d": {
      labels: ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"],
      present: [21, 20, 4, 3, 22, 21, 22],
      absent: [1, 2, 0, 0, 1, 1, 1],
    },
    "30d": {
      labels: ["W1", "W2", "W3", "W4", "W5"],
      present: [104, 108, 106, 110, 107],
      absent: [6, 4, 7, 3, 5],
    },
    "90d": {
      labels: ["Sep", "Oct", "Nov", "Dec"],
      present: [412, 436, 428, 214],
      absent: [22, 18, 20, 9],
    },
  },
  leaveDistribution: [
    { label: "Annual", value: 46 },
    { label: "Sick", value: 18 },
    { label: "Casual", value: 12 },
    { label: "Parental", value: 6 },
    { label: "Unpaid", value: 3 },
  ],
};

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

const reportMonths = ["2026-07-01", "2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"];
const reportDepartments = departments.filter((d) => d.status === "Active").map((d) => d.name);

function reportRows(make: (dept: number, month: number) => (string | number)[]) {
  return reportMonths.flatMap((date, m) =>
    reportDepartments.map((department, d) => ({ date, department, values: make(d, m) })),
  );
}

export const reports: ReportDefinition[] = [
  {
    id: "headcount", group: "People", title: "Headcount by department", description: "Employees, joiners and leavers per month.",
    valueColumns: ["Headcount", "Joiners", "Leavers"], chartColumn: 0,
    rows: reportRows((d, m) => [3 + Math.floor(rand(d + 1) * 6) + (m > 3 ? 1 : 0), Math.floor(rand(d * 3 + m) * 2), Math.floor(rand(d * 5 + m + 2) * 1.3)]),
  },
  {
    id: "tenure", group: "People", title: "Tenure overview", description: "Average tenure and employee count per department.",
    valueColumns: ["Avg tenure (yrs)", "Employees"], chartColumn: 0,
    rows: reportRows((d, m) => [Math.round((1.5 + rand(d + 4) * 3 + m * 0.02) * 10) / 10, 3 + Math.floor(rand(d + 1) * 6)]),
  },
  {
    id: "attendance-summary", group: "Attendance", title: "Attendance summary", description: "Present days, late arrivals and absences.",
    valueColumns: ["Present days", "Late arrivals", "Absences"], chartColumn: 0,
    rows: reportRows((d, m) => [60 + Math.floor(rand(d * 7 + m) * 40), Math.floor(rand(d + m * 3) * 12), Math.floor(rand(d * 2 + m) * 6)]),
  },
  {
    id: "overtime", group: "Attendance", title: "Overtime hours", description: "Overtime hours logged per department.",
    valueColumns: ["Overtime hours", "Employees"], chartColumn: 0,
    rows: reportRows((d, m) => [Math.floor(rand(d * 11 + m * 7) * 90), 2 + Math.floor(rand(d + m) * 6)]),
  },
  {
    id: "leave-utilization", group: "Leave", title: "Leave utilization", description: "Leave days taken and requests pending.",
    valueColumns: ["Days taken", "Pending requests"], chartColumn: 0,
    rows: reportRows((d, m) => [Math.floor(rand(d * 13 + m * 3) * 40), Math.floor(rand(d + m * 5) * 4)]),
  },
  {
    id: "leave-liability", group: "Leave", title: "Leave balance liability", description: "Unused leave days carried by employees.",
    valueColumns: ["Unused days", "Employees"], chartColumn: 0,
    rows: reportRows((d, m) => [20 + Math.floor(rand(d * 17 + m) * 120), 3 + Math.floor(rand(d + 1) * 6)]),
  },
  {
    id: "payroll-cost", group: "Payroll", title: "Payroll cost summary", description: "Illustrative gross and net totals (INR).",
    valueColumns: ["Gross (INR)", "Net (INR)"], chartColumn: 0,
    rows: reportRows((d, m) => { const gross = 960000 + Math.floor(rand(d * 19 + m) * 1440000); return [gross, Math.round(gross * 0.78)]; }),
  },
  {
    id: "payroll-variance", group: "Payroll", title: "Payroll variance", description: "Planned versus actual cost (illustrative, USD).",
    valueColumns: ["Planned (INR)", "Actual (INR)"], chartColumn: 1,
    rows: reportRows((d, m) => { const planned = 1120000 + Math.floor(rand(d * 23 + 1) * 1120000); return [planned, planned + Math.floor((rand(d + m * 9) - 0.4) * 192000)]; }),
  },
];

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export const settingsDefaults: SettingsDefaults = {
  workspaceName: "Kaveri Technologies",
  locale: "English (India)",
  timezone: "Asia/Kolkata",
  dateFormat: "DD MMM YYYY",
  density: "Comfortable",
  notifications: [
    { id: "leave", label: "Leave requests", description: "When an employee submits or updates a leave request.", enabled: true },
    { id: "approvals", label: "Approvals", description: "Reminders for items waiting on your decision.", enabled: true },
    { id: "recruitment", label: "Recruitment updates", description: "Candidate stage changes and interview reminders.", enabled: false },
    { id: "payroll", label: "Payroll", description: "Payroll run status and publishing alerts.", enabled: true },
    { id: "digest", label: "Weekly digest", description: "A summary of people metrics every Monday.", enabled: false },
  ],
};

export const leaveTypes = ["Annual", "Sick", "Casual", "Parental", "Unpaid"] as const;
export const holidayRegions = ["All regions", "Mumbai", "Pune", "Bengaluru", "Hyderabad"];

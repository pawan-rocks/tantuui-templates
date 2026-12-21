import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  approvals as initialApprovals, calendarEvents as initialEvents, candidates as initialCandidates,
  departments as initialDepartments, documents as initialDocuments, employees as initialEmployees,
  goals as initialGoals, holidays as initialHolidays, interviews as initialInterviews, leaveRequests as initialLeave,
  notifications as initialNotifications, reviews as initialReviews, settingsDefaults, shifts as initialShifts,
  currentUser, TODAY,
} from "../../data/data";
import type {
  ApprovalItem, AppNotification, CalendarEvent, Candidate, CandidateStage, Department, Employee,
  Goal, GoalStatus, Holiday, HrDocument, Interview, LeaveRequest, Review, SettingsDefaults, Shift,
} from "../../types";
import { fullName } from "../../lib/format";

/**
 * Demo-only in-memory state. Initial values are copied from data.ts; nothing is persisted,
 * so a page refresh resets everything.
 */
interface DemoData {
  employees: Employee[];
  departments: Department[];
  leaveRequests: LeaveRequest[];
  approvals: ApprovalItem[];
  candidates: Candidate[];
  interviews: Interview[];
  holidays: Holiday[];
  goals: Goal[];
  reviews: Review[];
  documents: HrDocument[];
  events: CalendarEvent[];
  shifts: Shift[];
  notifications: AppNotification[];
  settings: SettingsDefaults;

  getEmployee: (id: string) => Employee | undefined;
  getDepartment: (id: string) => Department | undefined;
  nameOf: (id: string) => string;

  addEmployee: (e: Employee) => void;
  updateEmployee: (e: Employee) => void;
  setEmployeeStatus: (id: string, status: Employee["status"]) => void;
  upsertDepartment: (d: Department) => void;
  decideLeave: (id: string, decision: "Approved" | "Rejected") => void;
  decideApproval: (id: string, decision: "Approved" | "Rejected") => void;
  moveCandidate: (id: string, stage: CandidateStage) => void;
  updateGoal: (id: string, progress: number, note: string) => void;
  addDocument: (d: HrDocument) => void;
  addEvent: (e: CalendarEvent) => void;
  updateEvent: (e: CalendarEvent) => void;
  removeEvent: (id: string) => void;
  upsertHoliday: (h: Holiday) => void;
  removeHoliday: (id: string) => void;
  updateInterview: (i: Interview) => void;
  removeInterview: (id: string) => void;
  upsertShift: (s: Shift) => void;
  markAllNotificationsRead: () => void;
  setSettings: (s: SettingsDefaults) => void;
}

const Ctx = createContext<DemoData | null>(null);

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [departments, setDepartments] = useState(initialDepartments);
  const [leaveRequests, setLeaveRequests] = useState(initialLeave);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [candidates, setCandidates] = useState(initialCandidates);
  const [interviews, setInterviews] = useState(initialInterviews);
  const [holidays, setHolidays] = useState(initialHolidays);
  const [goals, setGoals] = useState(initialGoals);
  const [reviews] = useState(initialReviews);
  const [documents, setDocuments] = useState(initialDocuments);
  const [events, setEvents] = useState(initialEvents);
  const [shifts, setShifts] = useState(initialShifts);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [settings, setSettings] = useState(settingsDefaults);

  const employeeMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const departmentMap = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments]);

  const getEmployee = useCallback((id: string) => employeeMap.get(id), [employeeMap]);
  const getDepartment = useCallback((id: string) => departmentMap.get(id), [departmentMap]);
  const nameOf = useCallback(
    (id: string) => {
      const e = employeeMap.get(id);
      return e ? fullName(e) : id;
    },
    [employeeMap],
  );

  const decideLeave = useCallback((id: string, decision: "Approved" | "Rejected") => {
    setLeaveRequests((list) =>
      list.map((r) =>
        r.id === id
          ? { ...r, status: decision, history: [...r.history, { at: TODAY, by: currentUser.name, action: decision }] }
          : r,
      ),
    );
    setApprovals((list) => list.filter((a) => a.leaveRequestId !== id));
  }, []);

  const value: DemoData = {
    employees, departments, leaveRequests, approvals, candidates, interviews, holidays, goals, reviews,
    documents, events, shifts, notifications, settings,
    getEmployee, getDepartment, nameOf,
    addEmployee: (e) => setEmployees((l) => [e, ...l]),
    updateEmployee: (e) => setEmployees((l) => l.map((x) => (x.id === e.id ? e : x))),
    setEmployeeStatus: (id, status) => setEmployees((l) => l.map((x) => (x.id === id ? { ...x, status } : x))),
    upsertDepartment: (d) =>
      setDepartments((l) => (l.some((x) => x.id === d.id) ? l.map((x) => (x.id === d.id ? d : x)) : [...l, d])),
    decideLeave,
    decideApproval: (id, decision) => {
      const item = approvals.find((a) => a.id === id);
      if (item?.leaveRequestId) decideLeave(item.leaveRequestId, decision);
      else setApprovals((l) => l.filter((a) => a.id !== id));
    },
    moveCandidate: (id, stage) =>
      setCandidates((l) =>
        l.map((c) =>
          c.id === id
            ? { ...c, stage, activity: [...c.activity, { at: TODAY, text: `Moved to ${stage}` }] }
            : c,
        ),
      ),
    updateGoal: (id, progress, note) =>
      setGoals((l) =>
        l.map((g) => {
          if (g.id !== id) return g;
          const status: GoalStatus = progress >= 100 ? "Completed" : progress === 0 ? "Not started" : g.status === "Completed" ? "On track" : g.status;
          return { ...g, progress, status, updates: [...g.updates, { at: TODAY, note: note || "Progress updated", progress }] };
        }),
      ),
    addDocument: (d) => setDocuments((l) => [d, ...l]),
    addEvent: (e) => setEvents((l) => [...l, e]),
    updateEvent: (e) => setEvents((l) => l.map((x) => (x.id === e.id ? e : x))),
    removeEvent: (id) => setEvents((l) => l.filter((x) => x.id !== id)),
    upsertHoliday: (h) => setHolidays((l) => (l.some((x) => x.id === h.id) ? l.map((x) => (x.id === h.id ? h : x)) : [...l, h])),
    removeHoliday: (id) => setHolidays((l) => l.filter((x) => x.id !== id)),
    updateInterview: (i) => setInterviews((l) => l.map((x) => (x.id === i.id ? i : x))),
    removeInterview: (id) => setInterviews((l) => l.filter((x) => x.id !== id)),
    upsertShift: (s) =>
      setShifts((l) => (l.some((x) => x.id === s.id) ? l.map((x) => (x.id === s.id ? s : x)) : [...l, s])),
    markAllNotificationsRead: () => setNotifications((l) => l.map((n) => ({ ...n, read: true }))),
    setSettings,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemoData(): DemoData {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemoData must be used inside <DemoDataProvider>");
  return ctx;
}

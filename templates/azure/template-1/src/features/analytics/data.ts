import type { Tone } from "@/shared/charts/tone";
import { members, seedProjects, statuses, type Project, type ProjectStatus } from "@/features/projects/data";
import { BUILD_DAY, addDays, fromIso } from "@/shared/utils/day";

/* ------------------------------------------------------------------ Dates */

/** Data runs up to today; the picker allows a year back. */
export const HISTORY_DAYS = 365;
export const DEFAULT_DAYS = 30;

/** Last 30 days, ending today ("yyyy-mm-dd"). */
export function defaultRange(today: string) {
  return { start: fromIso(addDays(today, -(DEFAULT_DAYS - 1))), end: fromIso(today) };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const shortDate = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
export const longDate = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

/** Calendar days from start to end inclusive (local time, DST safe). */
export function daysIn(start: Date, end: Date): Date[] {
  const out: Date[] = [];
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  while (d.getTime() <= last) {
    out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/** The same-length period immediately before [start, end]. */
export function previousPeriod(start: Date, end: Date) {
  const n = daysIn(start, end).length;
  const prevEnd = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
  const prevStart = new Date(prevEnd.getFullYear(), prevEnd.getMonth(), prevEnd.getDate() - (n - 1));
  return { start: prevStart, end: prevEnd };
}

/* ------------------------------------------------------------------ Seeded mock values */

/** Day number since 1970 in local time; the key for every mock value. */
const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

/** Deterministic 0..1 noise for a key + salt, so server and client render the same numbers. */
function noiseKey(key: number, salt: number) {
  let h = key ^ (salt * 2654435761);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const noise = (d: Date, salt: number) => noiseKey(dayNumber(d), salt);

/** Slow 0..1 wave over a few months, so comparing a period with the one before shows real change. */
const season = (d: Date) => 0.5 + 0.5 * Math.sin(dayNumber(d) / 45);

export interface TrendPoint {
  date: Date;
  completed: number;
  inProgress: number;
  pending: number;
}

/** % of portfolio work completed / in progress / pending, per day. */
export function progressTrend(start: Date, end: Date): TrendPoint[] {
  const days = daysIn(start, end);
  const n = Math.max(1, days.length - 1);
  return days.map((date, i) => {
    // Rises across the selected range so any range reads as a trend
    const t = 0.6 * (i / n) + 0.4 * season(date);
    // Shares of all work, so the three never add up to more than 100
    const completed = Math.round(18 + 50 * t + 3 * (noise(date, 1) - 0.5));
    const inProgress = Math.round(10 + 14 * t + 2 * (noise(date, 2) - 0.5));
    const pending = Math.max(0, Math.min(100 - completed - inProgress, Math.round(3 + 5 * t + 2 * (noise(date, 3) - 0.5))));
    return { date, completed, inProgress, pending };
  });
}

/** Tasks completed and created per day. */
export function dailyTasks(start: Date, end: Date) {
  return daysIn(start, end).map((date) => {
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const created = Math.round((weekend ? 2 : 7) + 4 * noise(date, 4));
    const completed = Math.min(created, Math.round((weekend ? 1 : 4) + 3 * noise(date, 5) + 2 * season(date)));
    return { date, created, completed };
  });
}

/** Average team utilization (%) per day. */
export function dailyUtilization(start: Date, end: Date) {
  return daysIn(start, end).map((date) => ({ date, value: Math.round(80 + 10 * season(date) + 7 * noise(date, 6)) }));
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);
/** % change, rounded. 0 when there is no baseline. */
export const pctChange = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : 0);

export function taskCompletion(start: Date, end: Date) {
  const cur = dailyTasks(start, end);
  const prev = previousPeriod(start, end);
  const before = dailyTasks(prev.start, prev.end);
  const completed = sum(cur.map((d) => d.completed));
  const total = sum(cur.map((d) => d.created));
  return { completed, total, change: pctChange(completed, sum(before.map((d) => d.completed))), daily: cur, days: cur.length };
}

export function teamUtilization(start: Date, end: Date) {
  const days = dailyUtilization(start, end);
  const cur = avg(days.map((d) => d.value));
  const prev = previousPeriod(start, end);
  const before = avg(dailyUtilization(prev.start, prev.end).map((d) => d.value));
  // Change in percentage points, one decimal
  return { value: Math.round(cur), change: Math.round((cur - before) * 10) / 10, days: days.length };
}

/* ------------------------------------------------------------------ Projects */

/** For counts and ranking only; date fields here are relative to the build day. */
export const projects = seedProjects(BUILD_DAY);

export const statusChart: Record<ProjectStatus, { tone: Tone; dot: string }> = {
  Completed: { tone: "success500", dot: "tui-bg-success-500" },
  "In Progress": { tone: "info600", dot: "tui-bg-info-600" },
  Pending: { tone: "orange400", dot: "tui-bg-orange-400" },
  "On Hold": { tone: "coal300", dot: "tui-bg-coal-300" },
};

export function statusDistribution(list: Project[] = projects) {
  // Completed first, matching the legend order people scan for
  const order: ProjectStatus[] = ["Completed", ...statuses.filter((s) => s !== "Completed")];
  return order.map((status) => {
    const count = list.filter((p) => p.status === status).length;
    return { status, count, pct: list.length ? Math.round((count / list.length) * 100) : 0 };
  });
}

/** Last 12 points of a smooth rising line, varied per seed. Used for sparklines. */
export function sparkline(seed: number, rising = true): number[] {
  return Array.from({ length: 12 }, (_, i) => Math.round((rising ? i * 2 : 12 - i) + 6 * noiseKey(i, seed)));
}

export interface Kpi {
  label: string;
  value: number;
  change: string;
  /** "bad" = the number rose but that is bad news (shown red) */
  trend: "up" | "down" | "bad";
  icon: string;
  spark: Tone;
  seed: number;
}

export const kpis: Kpi[] = [
  {
    label: "Total Projects",
    value: projects.length,
    change: "+12%",
    trend: "up",
    icon: "folder",
    spark: "info600",
    seed: 11,
  },
  {
    label: "Active Projects",
    value: projects.filter((p) => p.status !== "Completed").length,
    change: "+8%",
    trend: "up",
    icon: "play_arrow",
    spark: "success500",
    seed: 12,
  },
  {
    label: "Completed Projects",
    value: projects.filter((p) => p.status === "Completed").length,
    change: "+50%",
    trend: "up",
    icon: "task_alt",
    spark: "indigo500",
    seed: 13,
  },
  {
    label: "At Risk Projects",
    value: projects.filter((p) => p.atRisk).length,
    change: "+1",
    // More at-risk projects is bad news, so this rise is shown in red
    trend: "bad",
    icon: "warning",
    spark: "orange500",
    seed: 14,
  },
];

export const topProjects = [...projects].sort((a, b) => b.progress - a.progress);

/* ------------------------------------------------------------------ Tasks */

export const tasksByStatus = [
  { label: "To Do", count: 8 },
  { label: "In Progress", count: 5 },
  { label: "In Review", count: 3 },
  { label: "Done", count: 12 },
];

/* ------------------------------------------------------------------ Team and resources */

const WEEKLY_CAPACITY = 40;
/** Hours per week an active project takes from each team member (mock). */
const HOURS_PER_PROJECT = 4;

export const resources = members.map((m, i) => {
  const active = projects.filter((p) => p.status !== "Completed" && p.status !== "On Hold" && p.team.includes(m.initials));
  const allocated = active.length * HOURS_PER_PROJECT;
  const utilization = Math.round((allocated / WEEKLY_CAPACITY) * 100);
  return {
    ...m,
    role: ["Project Manager", "UI/UX Designer", "Backend Developer", "Frontend Developer", "DevOps Engineer"][i] ?? "Team member",
    activeProjects: active.length,
    allocated,
    capacity: WEEKLY_CAPACITY,
    utilization,
  };
});

export function utilizationState(pct: number): { label: string; intent: "danger" | "warning" | "success" } {
  if (pct > 100) return { label: "Over capacity", intent: "danger" };
  if (pct >= 85) return { label: "At capacity", intent: "warning" };
  return { label: "Available", intent: "success" };
}

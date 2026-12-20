import { TODAY } from "../data/data";
import { addDays, fullName, parseISO, toISO } from "./format";
import type { Employee } from "../types";

export interface UpcomingEvent {
  employee: Employee;
  kind: "Birthday" | "Work anniversary";
  date: string;
  detail?: string;
}

/** Birthdays and work anniversaries falling within the next `days` days. */
export function upcomingEvents(employees: Employee[], days = 30, today = TODAY): UpcomingEvent[] {
  const start = parseISO(today);
  const end = parseISO(addDays(today, days));
  const out: UpcomingEvent[] = [];
  const project = (iso: string) => {
    const src = parseISO(iso);
    for (const year of [start.getFullYear(), start.getFullYear() + 1]) {
      const d = new Date(year, src.getMonth(), src.getDate());
      if (d >= start && d <= end) return d;
    }
    return null;
  };
  for (const e of employees) {
    if (e.status === "Inactive") continue;
    const b = project(e.dateOfBirth);
    if (b) out.push({ employee: e, kind: "Birthday", date: toISO(b) });
    const a = project(e.joinDate);
    if (a && parseISO(e.joinDate).getFullYear() < start.getFullYear()) {
      out.push({
        employee: e,
        kind: "Work anniversary",
        date: toISO(a),
        detail: `${a.getFullYear() - parseISO(e.joinDate).getFullYear()} years`,
      });
    }
  }
  return out.sort((x, y) => x.date.localeCompare(y.date));
}

export function tenureLabel(joinDate: string, today = TODAY): string {
  const a = parseISO(joinDate);
  const b = parseISO(today);
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) months -= 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y <= 0) return `${Math.max(m, 0)} mo`;
  return m === 0 ? `${y} yr` : `${y} yr ${m} mo`;
}

export function managerChain(employees: Employee[], id: string): string[] {
  const byId = new Map(employees.map((e) => [e.id, e]));
  const names: string[] = [];
  let cur = byId.get(id)?.managerId ?? null;
  while (cur) {
    const m = byId.get(cur);
    if (!m) break;
    names.push(fullName(m));
    cur = m.managerId;
  }
  return names;
}

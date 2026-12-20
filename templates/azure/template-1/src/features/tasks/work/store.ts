import { useSyncExternalStore } from "react";
import type { WorkItem } from "./data";

/** A comment on a work item. `at` is an ISO timestamp. */
export interface Comment {
  id: string;
  author: string;
  initials: string;
  at: string;
  text: string;
}

/** What the user changed on top of the sample data. Kept in localStorage (no backend yet). */
export interface Persisted {
  added: WorkItem[];
  overrides: Record<string, Partial<WorkItem>>;
  comments: Record<string, Comment[]>;
}

const KEY = "tasks.workitems.v1";
const EMPTY: Persisted = { added: [], overrides: {}, comments: {} };
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Persisted } = { raw: null, value: EMPTY };

function read(): Persisted {
  const raw = localStorage.getItem(KEY);
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const p = raw ? JSON.parse(raw) : null;
    if (p && Array.isArray(p.added) && p.overrides && typeof p.overrides === "object" && p.comments && typeof p.comments === "object") value = p;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: Persisted) {
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** Empty during SSR and hydration, then the saved changes. */
export const usePersisted = (): Persisted => useSyncExternalStore(subscribe, read, () => EMPTY);

/** False during SSR and hydration, true once the saved changes are readable. */
export const usePersistedReady = (): boolean => useSyncExternalStore(() => () => {}, () => true, () => false);

export function addWorkItem(item: Omit<WorkItem, "id">): string {
  const p = read();
  const n = p.added.reduce((m, i) => Math.max(m, Number(i.id.replace(/\D/g, "")) || 0), 2000) + 1;
  const id = `WI-${n}`;
  write({ ...p, added: [{ ...item, id }, ...p.added] });
  return id;
}

export function updateWorkItem(id: string, patch: Partial<WorkItem>) {
  const p = read();
  if (p.added.some((i) => i.id === id)) {
    write({ ...p, added: p.added.map((i) => (i.id === id ? { ...i, ...patch, id } : i)) });
  } else {
    write({ ...p, overrides: { ...p.overrides, [id]: { ...p.overrides[id], ...patch } } });
  }
}

export function addWorkComment(id: string, c: Omit<Comment, "id" | "at">) {
  const p = read();
  const comment: Comment = { ...c, id: `c-${Date.now().toString(36)}`, at: new Date().toISOString() };
  write({ ...p, comments: { ...p.comments, [id]: [...(p.comments[id] ?? []), comment] } });
}

"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { addDays } from "@/shared/utils/day";
import { seedWorkItems, type WorkItem, type WorkStatus } from "./data";
import { addWorkComment, addWorkItem, updateWorkItem, usePersisted, type Comment } from "./store";

/** The drawer: create on a day (optionally with a state), view an existing item read-only, or edit it. */
export type DrawerState =
  | { mode: "create"; created: string; status?: WorkStatus }
  | { mode: "view"; id: string }
  | { mode: "edit"; id: string };

export const CURRENT_USER = { name: "Aarav Joshi", initials: "AJ" };

interface State {
  items: WorkItem[];
  byId: (id: string) => WorkItem | undefined;
  commentsOf: (id: string) => Comment[];
  addItem: (item: Omit<WorkItem, "id">) => string;
  updateItem: (id: string, patch: Partial<WorkItem>) => void;
  addComment: (id: string, text: string) => void;
  drawer: DrawerState | null;
  openCreate: (created?: string, status?: WorkStatus) => void;
  /** Read-only summary first, with an Edit button (calendar clicks). */
  openView: (id: string) => void;
  openEdit: (id: string) => void;
  closeDrawer: () => void;
}
const Ctx = createContext<State | null>(null);

/** Sample comments on every fourth item, so the comment section is not empty. */
function seedComments(item: WorkItem): Comment[] {
  if (Number(item.id.replace(/\D/g, "")) % 4 !== 0) return [];
  return [
    { id: `${item.id}-s1`, author: "Sneha Mehta", initials: "SM", at: `${addDays(item.created, 1)}T10:30:00`, text: "Picked this up. I will share a first pass tomorrow." },
    { id: `${item.id}-s2`, author: "Manish Chauhan", initials: "MC", at: `${addDays(item.created, 2)}T16:05:00`, text: "Looks good. Please link the design once it is final." },
  ];
}

/** Work items (sample data plus saved changes), comments, and the Add / Edit drawer state. */
export function WorkItemsProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const saved = usePersisted();
  const [drawer, setDrawer] = useState<DrawerState | null>(null);
  const seed = useMemo(() => seedWorkItems(today), [today]);
  const items = useMemo(
    () => [...saved.added, ...seed.map((i) => (saved.overrides[i.id] ? { ...i, ...saved.overrides[i.id] } : i))],
    [saved, seed],
  );
  const byId = useCallback((id: string) => items.find((i) => i.id === id), [items]);
  const commentsOf = useCallback(
    (id: string) => {
      const item = items.find((i) => i.id === id);
      return [...(item ? seedComments(item) : []), ...(saved.comments[id] ?? [])];
    },
    [items, saved.comments],
  );
  const addComment = useCallback((id: string, text: string) => addWorkComment(id, { author: CURRENT_USER.name, initials: CURRENT_USER.initials, text }), []);
  const openCreate = useCallback((created?: string, status?: WorkStatus) => setDrawer({ mode: "create", created: created ?? today, status }), [today]);
  const openView = useCallback((id: string) => setDrawer({ mode: "view", id }), []);
  const openEdit = useCallback((id: string) => setDrawer({ mode: "edit", id }), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  const value = useMemo(
    () => ({ items, byId, commentsOf, addItem: addWorkItem, updateItem: updateWorkItem, addComment, drawer, openCreate, openView, openEdit, closeDrawer }),
    [items, byId, commentsOf, addComment, drawer, openCreate, openView, openEdit, closeDrawer],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWorkItems() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWorkItems must be used inside <WorkItemsProvider>");
  return ctx;
}

"use client";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { readStorage, writeStorage } from "@/shared/utils";
import { useToday } from "@/shared/hooks/useToday";
import { diffDays, addDays } from "@/shared/utils/day";
import { isSeedProject, seedProjects, type Project } from "./data";

export type TabId = "all" | "mine" | "active" | "completed" | "risk";
export type GroupBy = "none" | "status" | "priority";
export type ColumnKey = "status" | "progress" | "team" | "start" | "deadline" | "priority";
export type SortState = { columnKey: string; order: "asc" | "desc" } | null;

export interface Filters {
  tab: TabId;
  query: string;
  status: string;
  priority: string;
  team: string;
  from: string | null;
  to: string | null;
  groupBy: GroupBy;
}

export const defaultFilters: Filters = { tab: "all", query: "", status: "all", priority: "all", team: "all", from: null, to: null, groupBy: "none" };
export const allColumns: { key: ColumnKey; label: string }[] = [
  { key: "status", label: "Status" },
  { key: "progress", label: "Progress" },
  { key: "team", label: "Team" },
  { key: "start", label: "Start date" },
  { key: "deadline", label: "Deadline" },
  { key: "priority", label: "Priority" },
];

export interface SavedView { id: string; name: string; filters: Filters }
export type DrawerState =
  | { type: "create" }
  | { type: "edit"; id: string }
  | { type: "import" }
  | { type: "export" }
  | { type: "views" }
  | { type: "columns" }
  | null;

const VIEWS_KEY = "projects.views";
export const PAGE_SIZE = 6;

export function matchesTab(p: Project, tab: TabId) {
  switch (tab) {
    case "mine": return p.mine;
    case "active": return p.status !== "Completed";
    case "completed": return p.status === "Completed";
    case "risk": return p.atRisk;
    default: return true;
  }
}

interface ProjectsState {
  projects: Project[];
  /** Projects after tab, search and filters (before sort and paging) */
  filtered: Project[];
  addProject: (p: Omit<Project, "id">) => void;
  updateProject: (id: string, p: Partial<Omit<Project, "id">>) => void;
  deleteProject: (id: string) => void;
  importProjects: (rows: Omit<Project, "id">[]) => void;

  filters: Filters;
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  replaceFilters: (f: Filters) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;

  sort: SortState;
  setSort: (s: SortState) => void;
  page: number;
  setPage: (n: number) => void;
  layout: "list" | "grid";
  setLayout: (l: "list" | "grid") => void;
  visibleColumns: ColumnKey[];
  setVisibleColumns: (c: ColumnKey[]) => void;
  selected: string[];
  setSelected: (ids: string[]) => void;

  views: SavedView[];
  saveView: (name: string) => void;
  deleteView: (id: string) => void;

  drawer: DrawerState;
  openDrawer: (d: Exclude<DrawerState, null>) => void;
  closeDrawer: () => void;
  /** Null until the user refreshes, so static HTML and hydration match */
  refreshedAt: Date | null;
  /** Project waiting for delete confirmation */
  pendingDelete: Project | null;
  setPendingDelete: (p: Project | null) => void;
  refresh: () => void;
}

const viewListeners = new Set<() => void>();
function subscribeViews(cb: () => void) {
  viewListeners.add(cb);
  // Other tabs write through the storage event
  window.addEventListener("storage", cb);
  return () => { viewListeners.delete(cb); window.removeEventListener("storage", cb); };
}
function persistViews(next: SavedView[]) {
  writeStorage(VIEWS_KEY, JSON.stringify(next));
  viewListeners.forEach((cb) => cb());
}
function parseViews(raw: string | null): SavedView[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? (v as SavedView[]) : [];
  } catch {
    return [];
  }
}

const Ctx = createContext<ProjectsState | null>(null);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const [projects, setProjects] = useState<Project[]>(() => seedProjects(today));
  // Seed dates are relative to today. The page hydrates with the build day, then
  // useToday switches to the real date (or the day rolls over): shift the seed
  // projects by the difference. Created and imported projects keep their dates.
  const [seedDay, setSeedDay] = useState(today);
  if (seedDay !== today) {
    const shift = diffDays(seedDay, today);
    setSeedDay(today);
    setProjects((all) =>
      all.map((p) => (isSeedProject(p.id) ? { ...p, start: addDays(p.start, shift), deadline: addDays(p.deadline, shift) } : p)),
    );
  }
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [sort, setSort] = useState<SortState>(null);
  const [page, setPage] = useState(1);
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [visibleColumns, setVisibleColumns] = useState<ColumnKey[]>(allColumns.map((c) => c.key));
  const [selected, setSelected] = useState<string[]>([]);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

  // Saved views live in localStorage. The server snapshot is empty so static HTML matches hydration.
  const viewsRaw = useSyncExternalStore(subscribeViews, () => readStorage(VIEWS_KEY), () => null);
  const views = useMemo(() => parseViews(viewsRaw), [viewsRaw]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return projects.filter((p) => {
      if (!matchesTab(p, filters.tab)) return false;
      if (q && !`${p.name} ${p.desc} ${p.team.join(" ")}`.toLowerCase().includes(q)) return false;
      if (filters.status !== "all" && p.status !== filters.status) return false;
      if (filters.priority !== "all" && p.priority !== filters.priority) return false;
      if (filters.team !== "all" && !p.team.includes(filters.team)) return false;
      // ISO dates compare correctly as strings
      if (filters.from && p.deadline < filters.from) return false;
      if (filters.to && p.deadline > filters.to) return false;
      return true;
    });
  }, [projects, filters]);

  const setFilter = useCallback(<K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }, []);
  const replaceFilters = useCallback((f: Filters) => { setFilters(f); setPage(1); }, []);
  const clearFilters = useCallback(() => {
    setFilters((f) => ({ ...defaultFilters, tab: f.tab, groupBy: f.groupBy }));
    setPage(1);
  }, []);

  const hasActiveFilters =
    !!filters.query || filters.status !== "all" || filters.priority !== "all" || filters.team !== "all" || !!filters.from || !!filters.to;

  const addProject = useCallback((p: Omit<Project, "id">) => {
    setProjects((all) => [{ ...p, id: `new-${Date.now()}` }, ...all]);
  }, []);
  const updateProject = useCallback((id: string, patch: Partial<Omit<Project, "id">>) => {
    setProjects((all) => all.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);
  const deleteProject = useCallback((id: string) => {
    setProjects((all) => all.filter((p) => p.id !== id));
    setSelected((s) => s.filter((x) => x !== id));
  }, []);
  const importProjects = useCallback((rows: Omit<Project, "id">[]) => {
    const stamp = Date.now();
    setProjects((all) => [...rows.map((r, i) => ({ ...r, id: `imp-${stamp}-${i}` })), ...all]);
  }, []);

  const saveView = useCallback((name: string) => {
    persistViews([...views, { id: `v-${Date.now()}`, name, filters }]);
  }, [views, filters]);
  const deleteView = useCallback((id: string) => persistViews(views.filter((v) => v.id !== id)), [views]);

  const openDrawer = useCallback((d: Exclude<DrawerState, null>) => setDrawer(d), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  const refresh = useCallback(() => setRefreshedAt(new Date()), []);

  const value: ProjectsState = {
    projects, filtered, addProject, updateProject, deleteProject, importProjects,
    filters, setFilter, replaceFilters, clearFilters, hasActiveFilters,
    sort, setSort, page, setPage, layout, setLayout, visibleColumns, setVisibleColumns, selected, setSelected,
    views, saveView, deleteView, drawer, openDrawer, closeDrawer, refreshedAt, refresh, pendingDelete, setPendingDelete,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProjects() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProjects must be used inside <ProjectsProvider>");
  return ctx;
}

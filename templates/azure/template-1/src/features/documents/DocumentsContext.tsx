"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { addDays, diffDays } from "@/shared/utils/day";
import { fileKind, type FileKind } from "@/shared/utils/files";
import { ME, RECENT_DAYS, seedIds, seedItems, type Access, type DocItem, type ViewId } from "./data";

export type SortState = { columnKey: string; order: "asc" | "desc" } | null;
export type TypeFilter = "all" | "folder" | FileKind;
export type Dialog =
  | { type: "upload" }
  | { type: "new-folder" }
  | { type: "rename"; id: string }
  | { type: "share"; id: string }
  | { type: "preview"; id: string }
  | { type: "delete-forever"; ids: string[] }
  | { type: "empty-trash" }
  | null;

interface State {
  today: string;
  items: DocItem[];
  view: ViewId;
  folderId: string | null;
  /** Items to show for the current view, folder, search and type filter (before sort) */
  visible: DocItem[];
  path: DocItem[];
  openView: (v: ViewId) => void;
  openFolder: (id: string | null) => void;
  query: string;
  setQuery: (q: string) => void;
  typeFilter: TypeFilter;
  setTypeFilter: (t: TypeFilter) => void;
  sort: SortState;
  setSort: (s: SortState) => void;
  layout: "list" | "grid";
  setLayout: (l: "list" | "grid") => void;
  selected: string[];
  setSelected: (ids: string[]) => void;

  upload: (files: File[], parentId: string | null) => void;
  createFolder: (name: string, parentId: string | null) => void;
  rename: (id: string, name: string) => void;
  share: (id: string, list: { name: string; access: Access }[]) => void;
  toggleStar: (ids: string[], on?: boolean) => void;
  trash: (ids: string[]) => void;
  restore: (ids: string[]) => void;
  deleteForever: (ids: string[]) => void;
  emptyTrash: () => void;
  isTrashed: (item: DocItem) => boolean;
  childCount: (id: string) => number;
  folderBytes: (id: string) => number;

  dialog: Dialog;
  setDialog: (d: Dialog) => void;
  notice: string;
}

const Ctx = createContext<State | null>(null);
const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function DocumentsProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const [items, setItems] = useState<DocItem[]>(() => seedItems(today));
  const [seedDay, setSeedDay] = useState(today);
  if (seedDay !== today) {
    // Seed dates are relative to today; shift them when the day changes (build day -> real date)
    const shift = diffDays(seedDay, today);
    setSeedDay(today);
    setItems((all) => all.map((i) => (seedIds.has(i.id) ? { ...i, day: addDays(i.day, shift) } : i)));
  }

  const [view, setView] = useState<ViewId>("all");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [query, setQueryState] = useState("");
  const [typeFilter, setTypeFilterState] = useState<TypeFilter>("all");
  const [sort, setSort] = useState<SortState>(null);
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState("");

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const isTrashed = useCallback(
    (item: DocItem) => {
      let cur: DocItem | undefined = item;
      while (cur) {
        if (cur.trashed) return true;
        cur = cur.parentId ? byId.get(cur.parentId) : undefined;
      }
      return false;
    },
    [byId],
  );
  const descendants = useCallback(
    (id: string): string[] => {
      // Iterative walk so the callback doesn't reference itself
      const out: string[] = [];
      const stack = [id];
      while (stack.length) {
        const cur = stack.pop()!;
        for (const c of items) if (c.parentId === cur) { out.push(c.id); stack.push(c.id); }
      }
      return out;
    },
    [items],
  );
  const childCount = useCallback((id: string) => items.filter((i) => i.parentId === id && !i.trashed).length, [items]);
  const folderBytes = useCallback(
    (id: string) => descendants(id).reduce((n, d) => n + (byId.get(d)?.bytes ?? 0), 0),
    [descendants, byId],
  );

  const path = useMemo(() => {
    const out: DocItem[] = [];
    let cur = folderId ? byId.get(folderId) : undefined;
    while (cur) {
      out.unshift(cur);
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }
    return out;
  }, [folderId, byId]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const live = items.filter((i) => !isTrashed(i));
    let list: DocItem[];
    if (view === "trash") list = items.filter((i) => i.trashed);
    // Searching looks across the whole workspace, not only the open folder
    else if (q) list = live;
    else if (view === "all") list = live.filter((i) => i.parentId === folderId && (folderId !== null || !i.project));
    else if (view === "recent") list = live.filter((i) => i.type === "file" && diffDays(i.day, today) <= RECENT_DAYS);
    else if (view === "starred") list = live.filter((i) => i.starred);
    else list = live.filter((i) => i.sharedWithMe);
    if (q) list = list.filter((i) => i.name.toLowerCase().includes(q));
    if (typeFilter !== "all") list = list.filter((i) => (typeFilter === "folder" ? i.type === "folder" : i.type === "file" && fileKind(i.name) === typeFilter));
    return list;
  }, [items, view, folderId, query, typeFilter, today, isTrashed]);

  const reset = () => {
    setSelected([]);
    setQueryState("");
  };
  const openView = useCallback((v: ViewId) => {
    setView(v);
    setFolderId(null);
    reset();
  }, []);
  const openFolder = useCallback((id: string | null) => {
    setView("all");
    setFolderId(id);
    reset();
  }, []);
  const setQuery = useCallback((q: string) => { setQueryState(q); setSelected([]); }, []);
  const setTypeFilter = useCallback((t: TypeFilter) => { setTypeFilterState(t); setSelected([]); }, []);

  const patch = (ids: string[], fn: (i: DocItem) => DocItem) => setItems((all) => all.map((i) => (ids.includes(i.id) ? fn(i) : i)));

  const upload = useCallback((files: File[], parentId: string | null) => {
    const stamp = Date.now().toString(36);
    const time = nowTime();
    setItems((all) => [
      ...files.map((f, n) => ({
        id: `up-${stamp}-${n}`,
        name: f.name,
        type: "file" as const,
        parentId,
        owner: ME,
        day: today,
        time,
        bytes: f.size,
        starred: false,
        sharedWithMe: false,
        trashed: false,
        sharedWith: [],
        url: URL.createObjectURL(f),
      })),
      ...all,
    ]);
    setNotice(`${files.length} file${files.length === 1 ? "" : "s"} uploaded`);
  }, [today]);
  const createFolder = useCallback((name: string, parentId: string | null) => {
    setItems((all) => [
      { id: `fo-${Date.now().toString(36)}`, name, type: "folder", parentId, project: false, owner: ME, day: today, time: nowTime(), starred: false, sharedWithMe: false, trashed: false, sharedWith: [] },
      ...all,
    ]);
    setNotice(`Folder ${name} created`);
  }, [today]);
  const rename = useCallback((id: string, name: string) => {
    patch([id], (i) => ({ ...i, name, day: today, time: nowTime() }));
    setNotice(`Renamed to ${name}`);
  }, [today]);
  const share = useCallback((id: string, list: { name: string; access: Access }[]) => {
    patch([id], (i) => ({ ...i, sharedWith: list }));
    setNotice("Sharing updated");
  }, []);
  const toggleStar = useCallback((ids: string[], on?: boolean) => {
    patch(ids, (i) => ({ ...i, starred: on ?? !i.starred }));
  }, []);
  const trash = useCallback((ids: string[]) => {
    patch(ids, (i) => ({ ...i, trashed: true }));
    setSelected([]);
    setNotice(`${ids.length} item${ids.length === 1 ? "" : "s"} moved to Trash`);
  }, []);
  const restore = useCallback((ids: string[]) => {
    patch(ids, (i) => ({ ...i, trashed: false }));
    setSelected([]);
    setNotice(`${ids.length} item${ids.length === 1 ? "" : "s"} restored`);
  }, []);
  const deleteForever = useCallback((ids: string[]) => {
    const gone = new Set(ids.flatMap((id) => [id, ...descendants(id)]));
    setItems((all) => {
      all.forEach((i) => gone.has(i.id) && i.url && URL.revokeObjectURL(i.url));
      return all.filter((i) => !gone.has(i.id));
    });
    setSelected([]);
    setNotice(`${ids.length} item${ids.length === 1 ? "" : "s"} deleted forever`);
  }, [descendants]);
  const emptyTrash = useCallback(() => deleteForever(items.filter((i) => i.trashed).map((i) => i.id)), [items, deleteForever]);

  const value: State = {
    today, items, view, folderId, visible, path, openView, openFolder, query, setQuery, typeFilter, setTypeFilter, sort, setSort, layout, setLayout, selected, setSelected,
    upload, createFolder, rename, share, toggleStar, trash, restore, deleteForever, emptyTrash, isTrashed, childCount, folderBytes, dialog, setDialog, notice,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDocuments() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDocuments must be used inside <DocumentsProvider>");
  return ctx;
}

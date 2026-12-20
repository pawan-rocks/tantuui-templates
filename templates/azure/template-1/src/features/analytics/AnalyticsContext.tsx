"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { defaultRange } from "./data";

export type AnalyticsTab = "overview" | "projects" | "tasks" | "team" | "resources";

interface AnalyticsState {
  tab: AnalyticsTab;
  setTab: (t: AnalyticsTab) => void;
  /** "yyyy-mm-dd" */
  today: string;
  start: Date;
  end: Date;
  setRange: (start: Date, end: Date) => void;
  exportOpen: boolean;
  openExport: () => void;
  closeExport: () => void;
}

const Ctx = createContext<AnalyticsState | null>(null);

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<AnalyticsTab>("overview");
  const today = useToday();
  // null = default "last 30 days", which follows today (hydration, midnight)
  const [custom, setCustom] = useState<{ start: Date; end: Date } | null>(null);
  const range = useMemo(() => custom ?? defaultRange(today), [custom, today]);
  const [exportOpen, setExportOpen] = useState(false);
  const setRange = useCallback((start: Date, end: Date) => setCustom({ start, end }), []);
  const openExport = useCallback(() => setExportOpen(true), []);
  const closeExport = useCallback(() => setExportOpen(false), []);
  const value = useMemo(
    () => ({ tab, setTab, today, start: range.start, end: range.end, setRange, exportOpen, openExport, closeExport }),
    [tab, today, range, setRange, exportOpen, openExport, closeExport],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAnalytics() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAnalytics must be used inside <AnalyticsProvider>");
  return ctx;
}

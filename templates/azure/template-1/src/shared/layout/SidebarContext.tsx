"use client";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { readStorage, writeStorage } from "@/shared/utils";

const STORAGE_KEY = "sidebar-collapsed";

// Collapsed state lives in localStorage so it survives reloads.
// useSyncExternalStore reads it without a hydration mismatch (server snapshot = expanded).
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};
const getSnapshot = () => readStorage(STORAGE_KEY) === "1";
const getServerSnapshot = () => false;

interface SidebarState {
  /** Desktop (lg+): icon-only rail */
  collapsed: boolean;
  toggleCollapsed: () => void;
  /** Mobile (<lg): off-canvas drawer */
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const SidebarContext = createContext<SidebarState | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleCollapsed = useCallback(() => {
    writeStorage(STORAGE_KEY, getSnapshot() ? "0" : "1");
    listeners.forEach((l) => l());
  }, []);
  const value = useMemo(() => ({ collapsed, toggleCollapsed, mobileOpen, setMobileOpen }), [collapsed, toggleCollapsed, mobileOpen]);
  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used inside <SidebarProvider>");
  return ctx;
}

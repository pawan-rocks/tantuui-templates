"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { addDays, diffDays } from "@/shared/utils/day";
import { readStorage, writeStorage } from "@/shared/utils";
import { defaultSettings, seedAudit, sections, type AuditEntry, type SectionId, type Settings } from "./data";
import { validate, type FieldErrors } from "./validation";

const KEY = "workspace.settings";
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}

/** Saved values merged over defaults, so settings added later get their default. */
function parse(raw: string | null): Settings {
  if (!raw) return defaultSettings;
  try {
    const v = JSON.parse(raw) as Partial<Settings>;
    const out = { ...defaultSettings } as Record<keyof Settings, unknown>;
    for (const k of Object.keys(defaultSettings) as (keyof Settings)[]) {
      if (v[k] && typeof v[k] === "object") out[k] = { ...defaultSettings[k], ...v[k] };
    }
    return out as Settings;
  } catch {
    return defaultSettings;
  }
}

type Patch<S extends keyof Settings> = Partial<Settings[S]>;

interface SettingsState {
  today: string;
  section: SectionId;
  setSection: (s: SectionId) => void;
  draft: Settings;
  update: <S extends keyof Settings>(section: S, patch: Patch<S>) => void;
  dirty: boolean;
  /** Sections with unsaved changes */
  dirtySections: Set<keyof Settings>;
  errors: FieldErrors;
  /** Validates, saves to localStorage and logs it. Returns false when there are errors. */
  save: () => boolean;
  discard: () => void;
  status: "idle" | "saved" | "error";
  audit: AuditEntry[];
}

const Ctx = createContext<SettingsState | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const raw = useSyncExternalStore(subscribe, () => readStorage(KEY), () => null);
  const saved = useMemo(() => parse(raw), [raw]);

  const [draft, setDraft] = useState<Settings>(saved);
  // Saved values arrive from localStorage after hydration; adopt them as the new baseline
  const [baseline, setBaseline] = useState(saved);
  if (baseline !== saved) {
    setBaseline(saved);
    setDraft(saved);
  }

  const [section, setSection] = useState<SectionId>("general");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SettingsState["status"]>("idle");

  const [audit, setAudit] = useState<AuditEntry[]>(() => seedAudit(today));
  const [auditDay, setAuditDay] = useState(today);
  if (auditDay !== today) {
    const shift = diffDays(auditDay, today);
    setAuditDay(today);
    setAudit((all) => all.map((a) => (a.id.startsWith("a") ? { ...a, day: addDays(a.day, shift) } : a)));
  }

  const dirtySections = useMemo(
    () => new Set((Object.keys(draft) as (keyof Settings)[]).filter((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k]))),
    [draft, saved],
  );
  const dirty = dirtySections.size > 0;

  const update = useCallback(<S extends keyof Settings>(s: S, patch: Patch<S>) => {
    setDraft((d) => ({ ...d, [s]: { ...d[s], ...patch } }));
    setStatus("idle");
    // Clear errors for the fields being edited
    setErrors((e) => {
      const next = { ...e };
      for (const f of Object.keys(patch)) delete next[`${s}.${f}`];
      return next;
    });
  }, []);

  const save = useCallback(() => {
    const found = validate(draft);
    setErrors(found);
    const keys = Object.keys(found);
    if (keys.length) {
      setStatus("error");
      // Show the first section that has a problem
      const first = sections.find((s) => keys.some((k) => k.startsWith(`${s.id}.`)));
      if (first) setSection(first.id);
      return false;
    }
    writeStorage(KEY, JSON.stringify(draft));
    listeners.forEach((cb) => cb());
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const changed = sections.filter((s) => dirtySections.has(s.id as keyof Settings)).map((s) => s.label);
    setAudit((all) => [
      { id: `s-${now.getTime()}`, day: today, time, user: "Aarav Joshi", action: "Settings", target: `Updated ${changed.join(", ")}`, ip: "103.21.58.14" },
      ...all,
    ]);
    setStatus("saved");
    return true;
  }, [draft, dirtySections, today]);

  const discard = useCallback(() => {
    setDraft(saved);
    setErrors({});
    setStatus("idle");
  }, [saved]);

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const value: SettingsState = { today, section, setSection, draft, update, dirty, dirtySections, errors, save, discard, status, audit };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}

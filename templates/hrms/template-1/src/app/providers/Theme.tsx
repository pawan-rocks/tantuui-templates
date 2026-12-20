import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_PALETTE, THEMES, type ThemePalette } from "../themes";

export type ThemeMode = "light" | "dark" | "system";
interface ThemeState {
  mode: ThemeMode;
  /** Resolved theme actually applied (system -> light/dark). */
  resolved: "light" | "dark";
  /** Colour theme: four TantuUI scales applied across the UI. */
  palette: ThemePalette;
  setMode: (m: ThemeMode) => void;
  setPalette: (p: ThemePalette) => void;
}
const MODE_KEY = "atlas.theme";
const PALETTE_KEY = "atlas.palette";
const Ctx = createContext<ThemeState | null>(null);
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, v: string) => { try { localStorage.setItem(key, v); } catch { /* storage unavailable */ } };
const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => (["light", "dark", "system"].includes(read(MODE_KEY) ?? "") ? (read(MODE_KEY) as ThemeMode) : "light"));
  const [palette, setPaletteState] = useState<ThemePalette>(() => (THEMES.some((t) => t.id === read(PALETTE_KEY)) ? (read(PALETTE_KEY) as ThemePalette) : DEFAULT_PALETTE));
  const [systemDark, setSystemDark] = useState(prefersDark);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSystemDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const resolved = mode === "system" ? (systemDark ? "dark" : "light") : mode;
  // Layout effect: apply before the first paint so colours do not animate from the default theme.
  useLayoutEffect(() => {
    // On <body> so TantuUI's [data-theme=dark] block beats its own :root light block.
    document.body.dataset.theme = resolved;
    document.documentElement.dataset.palette = palette;
  }, [resolved, palette]);
  const setMode = useCallback((m: ThemeMode) => { write(MODE_KEY, m); setModeState(m); }, []);
  const setPalette = useCallback((p: ThemePalette) => { write(PALETTE_KEY, p); setPaletteState(p); }, []);
  const value = useMemo(() => ({ mode, resolved, palette, setMode, setPalette }), [mode, resolved, palette, setMode, setPalette]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useTheme(): ThemeState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

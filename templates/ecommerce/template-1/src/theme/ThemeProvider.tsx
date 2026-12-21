import { createContext, useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { dark } from "./dark";
import { light } from "./light";
import { applyTokens, type ThemeMode } from "./tokens";
import { applyPalette, DEFAULT_PALETTE, PALETTES, type PaletteId } from "./palettes";

const KEY = "tantustore.theme";
const PALETTE_KEY = "tantustore.palette";
const SIDENAV_KEY = "tantustore.sidenav";

export interface ThemeState {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
  palette: PaletteId;
  setPalette: (p: PaletteId) => void;
  /** Show the multi-level side navigation on large screens. */
  sideNav: boolean;
  setSideNav: (v: boolean) => void;
}

export const ThemeContext = createContext<ThemeState | null>(null);

const initial = (): ThemeMode => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* storage unavailable */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const initialPalette = (): PaletteId => {
  try {
    const saved = localStorage.getItem(PALETTE_KEY);
    if (PALETTES.some((p) => p.id === saved)) return saved as PaletteId;
  } catch { /* storage unavailable */ }
  return DEFAULT_PALETTE;
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(initial);
  const [palette, setPaletteState] = useState<PaletteId>(initialPalette);
  const [sideNav, setSideNavState] = useState<boolean>(() => {
    try { return localStorage.getItem(SIDENAV_KEY) !== "off"; } catch { return true; }
  });

  // Layout effect so tokens are on <body> before first paint. data-theme drives TantuUI's own dark tokens.
  useLayoutEffect(() => {
    document.body.dataset.theme = mode;
    applyTokens(mode === "dark" ? dark : light);
  }, [mode]);

  useLayoutEffect(() => { applyPalette(palette); }, [palette]);

  const setMode = useCallback((m: ThemeMode) => {
    try { localStorage.setItem(KEY, m); } catch { /* storage unavailable */ }
    setModeState(m);
  }, []);
  const toggle = useCallback(() => setMode(mode === "dark" ? "light" : "dark"), [mode, setMode]);

  const setPalette = useCallback((p: PaletteId) => {
    try { localStorage.setItem(PALETTE_KEY, p); } catch { /* storage unavailable */ }
    setPaletteState(p);
  }, []);

  const setSideNav = useCallback((v: boolean) => {
    try { localStorage.setItem(SIDENAV_KEY, v ? "on" : "off"); } catch { /* storage unavailable */ }
    setSideNavState(v);
  }, []);

  const value = useMemo(
    () => ({ mode, setMode, toggle, palette, setPalette, sideNav, setSideNav }),
    [mode, setMode, toggle, palette, setPalette, sideNav, setSideNav],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

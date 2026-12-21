/**
 * Multicolor palettes, same idea as the HRMS template: each theme is four TantuUI scales
 * [primary, secondary, tertiary, accent]. The primary scale re-points TantuUI's `brand-primary`
 * (so every TantuUI component follows). Secondary, tertiary and accent become --ts-c2/c3/c4-* scales
 * that the --ts-secondary/tertiary/accent tokens read, in both light and dark.
 */
export const PALETTES = [
  { id: "tantu", label: "Tantu", scales: ["brand-primary", "brand-tertiary", "brand-pink", "teal"] },
  { id: "ocean", label: "Ocean", scales: ["info", "teal", "indigo", "mint"] },
  { id: "forest", label: "Forest", scales: ["teal", "info", "mint", "orange"] },
  { id: "sunset", label: "Sunset", scales: ["orange", "rose", "brand-pink", "info"] },
  { id: "berry", label: "Berry", scales: ["rose", "brand-primary", "indigo", "orange"] },
  { id: "slate", label: "Slate", scales: ["coal", "info", "teal", "orange"] },
] as const;

export type PaletteId = (typeof PALETTES)[number]["id"];
export const DEFAULT_PALETTE: PaletteId = "tantu";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export function applyPalette(id: PaletteId, el: HTMLElement = document.body) {
  const p = PALETTES.find((x) => x.id === id) ?? PALETTES[0];
  const [primary, ...others] = p.scales;
  for (const s of STEPS) {
    const prop = `--tui-color-brand-primary-${s}`;
    if (primary === "brand-primary") el.style.removeProperty(prop);
    else el.style.setProperty(prop, `var(--tui-color-${primary}-${s})`);
    others.forEach((scale, i) => el.style.setProperty(`--ts-c${i + 2}-${s}`, `var(--tui-color-${scale}-${s})`));
  }
}

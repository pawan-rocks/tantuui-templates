"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

/** "auto" fits as many rows as the space allows; a number is a fixed page size the user picked. */
export type PerPage = "auto" | number;
export const PER_PAGE_OPTIONS = [10, 25, 50] as const;

/**
 * Where the table gets its height from.
 * "screen": from the table's top down to the bottom of the window (full-page lists).
 * "parent": the height of its parent, which must give it one (e.g. a flex child of a drawer body).
 */
export type FitMode = "screen" | "parent";

// Fallbacks until the real header, rows and pager are rendered and measured.
const HEAD_H = 46;
const LINE_H = 60;
const PAGER_H = 40;
/** Gap between the list and the pager (tui-spacing-3). */
const GAP = 12;
/** Never shorter than this, even when the list starts low on the page; the page scrolls instead. */
const MIN_H = 320;
/** At least this many table rows, or rows of cards. */
const MIN_LINES = 2;

/**
 * Height of what follows the box down to the end of the page: later siblings of the box and of each
 * ancestor, plus the ancestors' bottom padding and border. Empty space from a stretched (min-height)
 * container is not counted, so the box can grow into it.
 */
function spaceBelow(box: HTMLElement): number {
  let total = 0;
  for (let el: HTMLElement = box; el.parentElement && el.parentElement !== document.body; el = el.parentElement) {
    const parent = el.parentElement;
    const ps = getComputedStyle(parent);
    // Children of a row (flex row) sit side by side, so they don't add height below
    const stacked = !(ps.display.includes("flex") && ps.flexDirection.startsWith("row"));
    if (stacked) {
      const gap = parseFloat(ps.rowGap) || 0;
      for (let sib = el.nextElementSibling; sib; sib = sib.nextElementSibling) {
        const cs = getComputedStyle(sib);
        if (cs.position === "fixed" || cs.position === "absolute" || cs.display === "none") continue;
        total += (sib as HTMLElement).offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom) + gap;
      }
    }
    total += parseFloat(ps.paddingBottom) + parseFloat(ps.borderBottomWidth);
  }
  return total;
}

const storageKey = (key: string) => `tui-per-page:${key}`;

function readSaved(key: string | undefined): PerPage | null {
  if (!key) return null;
  try {
    const saved = localStorage.getItem(storageKey(key));
    if (saved === "auto") return "auto";
    return saved && Number(saved) > 0 ? Number(saved) : null;
  } catch {
    return null; // Storage blocked (private mode): use the default.
  }
}
const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

/** Rows-per-page choice, remembered per table in localStorage when `key` is given. */
export function usePerPage(key: string | undefined, initial: PerPage) {
  // The static HTML is prerendered without localStorage, so the saved value is read on the client only.
  const saved = useSyncExternalStore(subscribeStorage, () => readSaved(key), () => null);
  const [chosen, setChosen] = useState<PerPage | null>(null);
  const set = useCallback(
    (v: PerPage) => {
      setChosen(v);
      if (!key) return;
      try { localStorage.setItem(storageKey(key), String(v)); } catch { /* ignore */ }
    },
    [key],
  );
  return [chosen ?? saved ?? initial, set] as const;
}

/**
 * What is laid out in the box, read from the DOM:
 * a table (one row per line) or a card grid marked `data-fit-list` (one grid row of `step` cards per line).
 */
interface Layout {
  /** The element that scrolls when the items don't fit. */
  content: HTMLElement;
  /** Items rendered on the current page. */
  shown: number;
  /** Height above the first line (the table header). */
  head: number;
  /** Items per line: 1 for a table, the number of grid columns for cards. */
  step: number;
  /** Measured height of each rendered line, including the gap to the next one. */
  lines: number[];
}

function readLayout(box: HTMLElement): Layout | null {
  const table = box.querySelector("table");
  if (table?.parentElement) {
    const rows = [...(table.tBodies[0]?.rows ?? [])];
    return { content: table.parentElement, shown: rows.length, head: table.tHead?.offsetHeight || HEAD_H, step: 1, lines: rows.map((r) => r.offsetHeight) };
  }
  const list = box.querySelector<HTMLElement>("[data-fit-list]");
  if (list?.parentElement) {
    const cs = getComputedStyle(list);
    const step = Math.max(1, cs.gridTemplateColumns.split(" ").filter(Boolean).length);
    const gap = parseFloat(cs.rowGap) || 0;
    const cards = [...list.children] as HTMLElement[];
    const lines: number[] = [];
    for (let i = 0; i < cards.length; i += step) {
      lines.push(Math.max(...cards.slice(i, i + step).map((c) => c.offsetHeight)) + gap);
    }
    return { content: list.parentElement, shown: cards.length, head: 0, step, lines };
  }
  return null;
}

const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/**
 * Sizes a list box (table or card grid) to the available height and finds how many items fit.
 *
 * 1. Estimate from the average height of the rendered rows (or rows of cards).
 * 2. After each render, check the real layout: if the rows overflow (some wrap to two lines),
 *    drop one row; if a full page leaves room for another row, add one. Once a row had to be
 *    dropped, it stops adding, so the count can't flip back and forth. A resize or new data
 *    starts over from step 1.
 *
 * Returns a ref for the box, its height ("screen" mode; "parent" mode uses CSS) and the item count.
 */
export function useTableFit(mode: FitMode | undefined, enabled: boolean, total: number, layoutKey: string) {
  const ref = useRef<HTMLDivElement>(null);
  const shrunk = useRef(false);
  const [height, setHeight] = useState<number>();
  const [rows, setRows] = useState(0);

  // 1. Box height and first estimate; again on resize, or when the content above moves the box.
  useEffect(() => {
    const box = ref.current;
    if (!mode || !enabled || !box) {
      setHeight(undefined);
      setRows(0);
      return;
    }
    let frame = 0;
    const estimate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let h = box.clientHeight;
        if (mode === "screen") {
          const top = box.getBoundingClientRect().top + window.scrollY;
          h = Math.max(MIN_H, Math.floor(window.innerHeight - top - spaceBelow(box)));
          setHeight(h);
        }
        const layout = readLayout(box);
        const pager = box.querySelector<HTMLElement>("[data-pager]")?.offsetHeight || PAGER_H;
        const free = h - (layout?.head ?? HEAD_H) - pager - GAP - 2; // 2px: wrapper border
        const line = average(layout?.lines ?? []) || LINE_H;
        const step = layout?.step ?? 1;
        shrunk.current = false;
        setRows(step * Math.max(MIN_LINES, Math.floor(free / line)));
      });
    };
    estimate();
    window.addEventListener("resize", estimate);
    // "screen": anything above the list changing height (filters, tabs) moves its top.
    const ro = new ResizeObserver(estimate);
    ro.observe(mode === "screen" ? document.body : box);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", estimate);
      ro.disconnect();
    };
  }, [mode, enabled, total, layoutKey]);

  // 2. Correct the estimate against the rendered rows, before the browser paints. Runs after every
  //    render (a new page, data or size); it only sets state when the count is wrong, so it settles.
  // No deps on purpose: the rendered rows are read from the DOM.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const box = ref.current;
    if (!mode || !enabled || !box || !rows) return;
    const layout = readLayout(box);
    if (!layout || !layout.lines.length) return;
    const { content, shown, step, lines } = layout;
    // Cards: whole grid rows only (e.g. after switching from the table)
    if (rows % step) {
      setRows(Math.max(step * MIN_LINES, rows - (rows % step)));
      return;
    }
    const overflow = content.scrollHeight > content.clientHeight + 1;
    if (overflow) {
      if (rows > step * MIN_LINES) {
        shrunk.current = true;
        setRows(rows - step);
      }
      return;
    }
    // Only a full page tells whether one more row would fit
    if (shrunk.current || shown < rows || total <= rows) return;
    const pager = box.querySelector<HTMLElement>("[data-pager]")?.offsetHeight || PAGER_H;
    const spare = box.clientHeight - content.offsetHeight - pager - GAP;
    if (spare >= Math.max(...lines)) setRows(rows + step);
  });

  return { ref, height, rows };
}

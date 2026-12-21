"use client";
import { Button, Select, Text } from "@/shared/ui";
import { PER_PAGE_OPTIONS, type PerPage } from "@/shared/hooks/useTableFit";
import { Icon } from "./Icon";

interface PaginationProps {
  /** 1-based current page; clamped to the available pages */
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  /** Plural noun for the summary, e.g. "projects" */
  noun?: string;
  /** Rows-per-page picker. Shown only when `onPerPageChange` is given. */
  perPage?: PerPage;
  /** Rows that fit the screen, shown as "Auto (n)". */
  autoRows?: number;
  onPerPageChange?: (v: PerPage) => void;
}

/**
 * Page numbers to show: always the first and last, the current page and one on each side,
 * with "…" for the gaps (1 … 4 5 6 … 12). Up to 7 pages are all shown.
 */
export function pageItems(current: number, pages: number): (number | "gap-start" | "gap-end")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const items: (number | "gap-start" | "gap-end")[] = [1];
  const from = Math.max(2, Math.min(current - 1, pages - 4));
  const to = Math.min(pages - 1, Math.max(current + 1, 5));
  if (from > 2) items.push("gap-start");
  for (let n = from; n <= to; n++) items.push(n);
  if (to < pages - 1) items.push("gap-end");
  items.push(pages);
  return items;
}

/** "Showing 1–6 of 24 projects" plus page buttons. */
export function Pagination({ page, total, pageSize, onChange, noun = "items", perPage, autoRows, onPerPageChange }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const from = total ? (current - 1) * pageSize + 1 : 0;
  const to = Math.min(current * pageSize, total);
  // "Auto" is the rows that fit the space, but never more than there are rows
  const autoShown = autoRows ? Math.min(autoRows, total) : undefined;
  // A fixed size of at least `total` shows the same as "Auto", so only list smaller ones
  // (plus the saved choice, so the picker always shows what is in effect)
  const sizes = PER_PAGE_OPTIONS.filter((n) => n < total || n === perPage);
  return (
    <div data-pager className="tui-flex tui-flex-col sm:tui-flex-row tui-items-center sm:tui-justify-between tui-gap-3">
      <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-3">
        <Text size="xs" color="secondary" aria-live="polite">
          Showing {from}–{to} of {total} {noun}
        </Text>
        {onPerPageChange && (
          <label className="tui-flex tui-items-center tui-gap-2">
            <Text as="span" size="xs" color="secondary" className="tui-whitespace-nowrap">Rows per page</Text>
            <Select
              size="xs"
              aria-label="Rows per page"
              value={String(perPage ?? "auto")}
              onChange={(e) => onPerPageChange(e.target.value === "auto" ? "auto" : Number(e.target.value))}
            >
              <option value="auto">{autoShown ? `Auto - ${autoShown}` : "Auto"}</option>
              {sizes.map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          </label>
        )}
      </div>
      {pages > 1 && (
        <nav aria-label="Pagination" className="tui-flex tui-items-center tui-gap-1">
          <Button variant="outline" size="sm" aria-label="Previous page" disabled={current === 1} onClick={() => onChange(current - 1)}>
            <Icon name="chevron_left" size="md" />
          </Button>
          {pageItems(current, pages).map((n) =>
            typeof n === "string" ? (
              <span key={n} aria-hidden="true" className="tui-px-1 tui-text-coal-500">…</span>
            ) : (
            <Button
              key={n}
              size="sm"
              variant={n === current ? "solid" : "outline"}
              intent={n === current ? "indigo" : "default"}
              aria-label={`Page ${n}`}
              aria-current={n === current ? "page" : undefined}
              onClick={() => onChange(n)}
            >
              {n}
            </Button>
            ),
          )}
          <Button variant="outline" size="sm" aria-label="Next page" disabled={current === pages} onClick={() => onChange(current + 1)}>
            <Icon name="chevron_right" size="md" />
          </Button>
        </nav>
      )}
    </div>
  );
}

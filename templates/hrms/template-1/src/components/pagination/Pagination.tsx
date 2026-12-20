import { forwardRef, useMemo, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
// Inside @tantuui/react these two imports become relative: "../../types" and "../Shimmer".
import { Shimmer, type BaseProps, type Intent, type Size } from "@tantuui/react";
import { getPaginationItems, usePageState } from "./usePagination";
import "./Pagination.css";

export interface PaginationSummaryInfo {
  /** 1-based index of the first item on this page (0 when there are no items) */
  from: number;
  /** 1-based index of the last item on this page */
  to: number;
  total: number;
  page: number;
  pageCount: number;
}

export interface PaginationLabels {
  previous?: string;
  next?: string;
  first?: string;
  last?: string;
  /** Accessible name of the whole bar */
  navigation?: string;
  /** Accessible name of a page button, receives the page number */
  page?: (page: number) => string;
}

export interface PaginationProps
  extends BaseProps,
    Omit<HTMLAttributes<HTMLElement>, "className" | "style" | "onChange" | "children"> {
  /** Current page (1-based). Use with `onChange` for controlled mode. */
  page?: number;
  /** Initial page for uncontrolled mode */
  defaultPage?: number;
  /** Called with the new page number */
  onChange?: (page: number) => void;
  /** Total number of items. Used with `pageSize` to compute the page count. */
  total?: number;
  /** Items per page */
  pageSize?: number;
  /** Number of pages. Overrides `total` / `pageSize` when you do not know the item count. */
  pageCount?: number;
  /** Pages shown on each side of the current page */
  siblingCount?: number;
  /** Pages always shown at the start and end */
  boundaryCount?: number;
  /** Style of the selected page button */
  variant?: "solid" | "outline" | "soft" | "plain";
  /** Color intent of the selected page and focus ring */
  intent?: Intent;
  /** Size */
  size?: Size;
  /** Show first / last page buttons */
  showFirstLast?: boolean;
  /** Show the "Showing 1-8 of 40 results" text (needs `total`) */
  showSummary?: boolean;
  /** Plural noun used by the default summary, e.g. "employees" */
  noun?: string;
  /** Custom summary content */
  summary?: ReactNode | ((info: PaginationSummaryInfo) => ReactNode);
  /** Stretch the bar to 100% width at every size. Below 40rem wide it always stretches. */
  fullWidth?: boolean;
  /** Accessible and mobile button labels */
  labels?: PaginationLabels;
  /** Disable every control */
  isDisabled?: boolean;
  /** Ghost / skeleton loading state */
  isGhost?: boolean;
  /** data-testid attribute */
  testId?: string;
}

const DEFAULT_LABELS: Required<PaginationLabels> = {
  previous: "Previous",
  next: "Next",
  first: "First page",
  last: "Last page",
  navigation: "Pagination",
  page: (p) => `Page ${p}`,
};

/** Color scale prefix of an intent, e.g. "primary" -> brand-primary, "success" -> success. */
const BRAND = new Set(["default", "primary", "secondary", "tertiary", "white", "black"]);
const scale = (intent: Intent) => (BRAND.has(intent) ? `brand-${intent}` : intent);

const Chevron = ({ dir }: { dir: "left" | "right" | "first" | "last" }) => (
  <svg className="tui-pagination__icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {dir === "left" && <path d="M10 3.5 5.5 8l4.5 4.5" />}
    {dir === "right" && <path d="M6 3.5 10.5 8 6 12.5" />}
    {dir === "first" && <path d="M8.5 3.5 4 8l4.5 4.5M12 3.5v9" />}
    {dir === "last" && <path d="M7.5 3.5 12 8l-4.5 4.5M4 3.5v9" />}
  </svg>
);

/**
 * Pagination, with page numbers on wide screens and a stretched Previous / "Page 2 of 9" / Next row on narrow ones.
 * The layout follows the width of the component itself (container query), not the window.
 *
 * ```tsx
 * <Pagination page={page} onChange={setPage} total={120} pageSize={10} noun="employees" />
 * <Pagination defaultPage={3} pageCount={12} variant="soft" intent="info" showFirstLast />
 * ```
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page: pageProp,
    defaultPage = 1,
    onChange,
    total,
    pageSize = 10,
    pageCount: pageCountProp,
    siblingCount = 1,
    boundaryCount = 1,
    variant = "solid",
    intent = "primary",
    size = "md",
    showFirstLast = false,
    showSummary = true,
    noun = "results",
    summary,
    fullWidth = false,
    labels,
    isDisabled = false,
    isGhost = false,
    className,
    style,
    testId,
    ...rest
  },
  ref,
) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const pageCount = Math.max(1, pageCountProp ?? Math.ceil((total ?? 0) / pageSize));
  const [rawPage, setPage] = usePageState(pageProp, defaultPage, onChange);
  const page = Math.min(Math.max(1, rawPage), pageCount);
  const items = useMemo(
    () => getPaginationItems(page, pageCount, siblingCount, boundaryCount),
    [page, pageCount, siblingCount, boundaryCount],
  );

  const go = (next: number) => {
    const clamped = Math.min(Math.max(1, next), pageCount);
    if (!isDisabled && clamped !== page) setPage(clamped);
  };

  const classes = [
    "tui-pagination",
    `tui-pagination--${size}`,
    `tui-pagination--${variant}`,
    fullWidth && "tui-pagination--full",
    isDisabled && "tui-pagination--disabled",
    className,
  ].filter(Boolean).join(" ");

  const accent = scale(intent);
  const rootStyle = {
    "--tui-pagination-accent": `var(--tui-color-${accent}-600)`,
    "--tui-pagination-accent-hover": `var(--tui-color-${accent}-700)`,
    "--tui-pagination-accent-soft": `var(--tui-color-${accent}-100)`,
    "--tui-pagination-accent-strong": `var(--tui-color-${accent}-800)`,
    ...style,
  } as CSSProperties;

  if (isGhost) {
    return (
      <nav ref={ref} className={classes} style={rootStyle} aria-label={text.navigation} aria-busy="true" data-testid={testId} {...rest}>
        <div className="tui-pagination__summary"><Shimmer width="10rem" height="1rem" shape="rounded" /></div>
        <div className="tui-pagination__nav"><Shimmer width="14rem" height="var(--tui-pagination-size)" shape="rounded" /></div>
      </nav>
    );
  }

  const from = total === 0 || total === undefined ? 0 : (page - 1) * pageSize + 1;
  const to = total === undefined ? 0 : Math.min(total, page * pageSize);
  const info: PaginationSummaryInfo = { from, to, total: total ?? 0, page, pageCount };
  const summaryContent =
    typeof summary === "function"
      ? summary(info)
      : summary ?? (total === undefined ? null : total === 0 ? `0 ${noun}` : `Showing ${from}-${to} of ${total} ${noun}`);
  const hasSummary = showSummary && summaryContent !== null && summaryContent !== undefined;

  const atStart = page <= 1;
  const atEnd = page >= pageCount;

  return (
    <nav ref={ref} className={classes} style={rootStyle} aria-label={text.navigation} data-testid={testId} {...rest}>
      {hasSummary && <div className="tui-pagination__summary" aria-live="polite">{summaryContent}</div>}
      <div className="tui-pagination__nav">
        {showFirstLast && (
          <button type="button" className="tui-pagination__btn tui-pagination__btn--first" aria-label={text.first} disabled={isDisabled || atStart} onClick={() => go(1)}>
            <Chevron dir="first" />
          </button>
        )}
        <button type="button" className="tui-pagination__btn tui-pagination__btn--prev" aria-label={text.previous} disabled={isDisabled || atStart} onClick={() => go(page - 1)}>
          <Chevron dir="left" />
          <span className="tui-pagination__btn-label">{text.previous}</span>
        </button>

        <ul className="tui-pagination__pages">
          {items.map((item) =>
            typeof item === "number" ? (
              <li key={item}>
                <button
                  type="button"
                  className={`tui-pagination__btn tui-pagination__page${item === page ? " tui-pagination__page--active" : ""}`}
                  aria-label={text.page(item)}
                  aria-current={item === page ? "page" : undefined}
                  disabled={isDisabled}
                  onClick={() => go(item)}
                >
                  {item}
                </button>
              </li>
            ) : (
              <li key={item} className="tui-pagination__ellipsis" aria-hidden="true">…</li>
            ),
          )}
        </ul>

        {/* Narrow layout replaces the numbers with a plain "Page x of y" between the stretched buttons. */}
        <span className="tui-pagination__status" aria-hidden="true">
          <strong>{page}</strong> / {pageCount}
        </span>

        <button type="button" className="tui-pagination__btn tui-pagination__btn--next" aria-label={text.next} disabled={isDisabled || atEnd} onClick={() => go(page + 1)}>
          <span className="tui-pagination__btn-label">{text.next}</span>
          <Chevron dir="right" />
        </button>
        {showFirstLast && (
          <button type="button" className="tui-pagination__btn tui-pagination__btn--last" aria-label={text.last} disabled={isDisabled || atEnd} onClick={() => go(pageCount)}>
            <Chevron dir="last" />
          </button>
        )}
      </div>
    </nav>
  );
});

Pagination.displayName = "Pagination";

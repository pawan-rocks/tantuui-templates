import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ExTable, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow,
} from "@tantuui/react";
import { Pagination } from "../pagination";
import { EmptyState } from "../common/States";
import { useDemoData } from "../../app/providers/DemoData";
import { useMediaQuery } from "../../lib/hooks";

/**
 * Column definition. Cells are TantuUI `TableCell`s:
 * - plain columns pass `render` output (or the raw value) as the cell content;
 * - columns with `prefix` / `subtitle` / `extra` use the TableCell title, subtitle, extra and prefixIcon slots.
 */
export interface DataColumn<T> {
  key: string;
  title: ReactNode;
  /** Field read for the cell value and used for sorting. */
  dataIndex?: keyof T & string;
  sorter?: boolean;
  align?: "left" | "center" | "right";
  width?: string;
  minWidth?: string;
  /** Custom cell content (becomes the TableCell title when a prefix/subtitle/extra is also set). */
  render?: (value: any, row: T, index: number) => ReactNode;
  /** TableCell `prefixIcon`, e.g. an avatar. */
  prefix?: (row: T) => ReactNode;
  /** TableCell `subtitle`: secondary line under the main text. */
  subtitle?: (row: T) => ReactNode;
  /** TableCell `extra`: third, quieter line. */
  extra?: (row: T) => ReactNode;
}

interface DataTableProps<T extends Record<string, any>> {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: keyof T & string;
  pageSize?: number;
  /** Controlled page (1-based). Omit for internal state. */
  page?: number;
  onPageChange?: (page: number) => void;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  noun?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Custom card for mobile widths. Optional: without it, a card is generated from `columns`. */
  mobileCard?: (row: T) => ReactNode;
}

type Sort = { columnKey: string; order: "asc" | "desc" } | null;
const SCROLL_X = "calc(var(--tui-spacing-80) * 2)";

/** Table built from TantuUI ExTable / TableHeaderCell / TableRow / TableCell, plus sorting, pagination, loading, empty and mobile states. */
export function DataTable<T extends Record<string, any>>({
  columns, rows, rowKey, pageSize = 8, page: pageProp, onPageChange, onRowClick, loading, noun,
  emptyTitle = "No results", emptyDescription = "Try adjusting your search or filters.", mobileCard,
}: DataTableProps<T>) {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const { settings } = useDemoData();
  const [internalPage, setInternalPage] = useState(1);
  const [sort, setSort] = useState<Sort>(null);
  const page = pageProp ?? internalPage;
  const setPage = onPageChange ?? setInternalPage;

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const key = columns.find((c) => c.key === sort.columnKey)?.dataIndex;
    if (!key) return rows;
    const dir = sort.order === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages, setPage]);

  const current = Math.min(page, pages);
  const slice = sorted.slice((current - 1) * pageSize, current * pageSize);
  const clickable = !!onRowClick;

  // none -> ascending -> descending -> none
  const toggleSort = (key: string) =>
    setSort((s) => (s?.columnKey !== key ? { columnKey: key, order: "asc" } : s.order === "asc" ? { columnKey: key, order: "desc" } : null));

  const rowProps = (row: T) =>
    clickable
      ? {
          onClick: () => onRowClick(row),
          tabIndex: 0,
          onKeyDown: (e: KeyboardEvent) => { if (e.key === "Enter") onRowClick(row); },
        }
      : {};

  const cell = (col: DataColumn<T>, row: T, index: number) => {
    const value = col.dataIndex ? row[col.dataIndex] : undefined;
    const content = col.render ? col.render(value, row, index) : (value as ReactNode);
    const structured = !!(col.prefix || col.subtitle || col.extra);
    return (
      <TableCell
        key={col.key}
        align={col.align}
        width={col.width}
        minWidth={col.minWidth}
        {...(structured
          ? { title: content, prefixIcon: col.prefix?.(row), subtitle: col.subtitle?.(row), extra: col.extra?.(row) }
          : { children: content })}
      />
    );
  };

  const content = (col: DataColumn<T>, row: T, index: number) => {
    const value = col.dataIndex ? row[col.dataIndex] : undefined;
    return col.render ? col.render(value, row, index) : (value as ReactNode);
  };
  const isBlank = (n: ReactNode) => n === null || n === undefined || n === "" || n === false;

  /** Default mobile card: the first column is the heading, titled columns become label/value pairs, and untitled columns (row actions) sit at the top right of the card, like an overflow menu. */
  const autoCard = (row: T, index: number) => {
    const [first, ...rest] = columns;
    const fields = rest.filter((c) => c.title);
    const actions = rest.filter((c) => !c.title);
    const open = clickable ? {
      role: "button" as const,
      tabIndex: 0,
      onClick: () => onRowClick(row),
      onKeyDown: (e: KeyboardEvent) => { if (e.key === "Enter") onRowClick(row); },
    } : {};
    return (
      <div className={`mobile-card mobile-card--auto ${clickable ? "" : "mobile-card--static"}`} {...open}>
        {first && (
          <div className="mobile-card__head">
            {first.prefix?.(row)}
            <div className="mobile-card__title">
              <span className="mobile-card__main">{content(first, row, index)}</span>
              {first.subtitle && <span className="mobile-card__sub">{first.subtitle(row)}</span>}
              {first.extra && <span className="mobile-card__sub">{first.extra(row)}</span>}
            </div>
            {actions.length > 0 && (
              <div className="mobile-card__actions" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                {actions.map((col) => <span key={col.key}>{content(col, row, index)}</span>)}
              </div>
            )}
          </div>
        )}
        {fields.length > 0 && (
          <dl className="mobile-card__fields">
            {fields.map((col) => {
              const v = content(col, row, index);
              return (
                <div key={col.key} className="mobile-card__field">
                  <dt>{col.title}</dt>
                  <dd>{isBlank(v) ? "\u2014" : v}</dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>
    );
  };

  const header = (
    <TableHeader>
      <TableRow>
        {columns.map((col) => (
          <TableHeaderCell
            key={col.key}
            title={col.title || undefined}
            align={col.align}
            width={col.width}
            minWidth={col.minWidth}
            sortable={col.sorter}
            sortOrder={sort?.columnKey === col.key ? sort.order : null}
            onSort={() => toggleSort(col.key)}
            verticalAlign="middle"
          />
        ))}
      </TableRow>
    </TableHeader>
  );

  return (
    <div className="table-scroll">
      {loading && isMobile ? (
        <div className="mobile-cards" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => <div key={i} className="mobile-card mobile-card--ghost" />)}
        </div>
      ) : loading ? (
        <ExTable rounded={false} scroll={{ x: SCROLL_X }} className="data-table" compact={settings.density === "Compact"}>
          {header}
          <TableBody>
            {Array.from({ length: 5 }, (_, i) => (
              <TableRow key={i} isGhost>
                {columns.map((col) => <TableCell key={col.key} isGhost ghostWidth="70%" />)}
              </TableRow>
            ))}
          </TableBody>
        </ExTable>
      ) : slice.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : isMobile ? (
        <div className="mobile-cards">{slice.map((r, i) => <div key={String(r[rowKey])}>{mobileCard ? mobileCard(r) : autoCard(r, i)}</div>)}</div>
      ) : (
        <ExTable
          rounded={false}
          hoverable
          compact={settings.density === "Compact"}
          scroll={{ x: SCROLL_X }}
          className={`data-table ${clickable ? "data-table--clickable" : ""}`}
        >
          {header}
          <TableBody>
            {slice.map((row, i) => (
              <TableRow key={String(row[rowKey])} {...rowProps(row)}>
                {columns.map((col) => cell(col, row, i))}
              </TableRow>
            ))}
          </TableBody>
        </ExTable>
      )}
      {!loading && (
        <div className="data-table__footer">
          <Pagination page={current} onChange={setPage} pageSize={pageSize} total={sorted.length} noun={noun} size="sm" />
        </div>
      )}
    </div>
  );
}

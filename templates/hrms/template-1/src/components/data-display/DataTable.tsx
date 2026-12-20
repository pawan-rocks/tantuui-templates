import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Button, ExTable, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow,
} from "@tantuui/react";
import { EmptyState } from "../common/States";
import { Icon } from "../common/Icon";
import { useDemoData } from "../../app/providers/DemoData";
import { useMediaQuery } from "../../lib/hooks";

export function Pagination({
  page, pageSize, total, onPageChange, noun = "results",
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  noun?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const visible = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  return (
    <div className="pagination">
      <span aria-live="polite">{total === 0 ? `0 ${noun}` : `Showing ${from}-${to} of ${total} ${noun}`}</span>
      <div className="pagination__pages">
        <Button size="sm" variant="outline" intent="default" iconOnly aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <Icon name="chevronLeft" size={16} />
        </Button>
        {visible.map((p) => (
          <Button
            key={p}
            size="sm"
            variant={p === page ? "solid" : "plain"}
            intent={p === page ? "primary" : "default"}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </Button>
        ))}
        <Button size="sm" variant="outline" intent="default" iconOnly aria-label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
          <Icon name="chevronRight" size={16} />
        </Button>
      </div>
    </div>
  );
}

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
  /** Rendered instead of the table on mobile widths (card list). */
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
      {loading ? (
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
      ) : isMobile && mobileCard ? (
        <div className="mobile-cards">{slice.map((r) => <div key={String(r[rowKey])}>{mobileCard(r)}</div>)}</div>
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
      {!loading && <Pagination page={current} pageSize={pageSize} total={sorted.length} onPageChange={setPage} noun={noun} />}
    </div>
  );
}

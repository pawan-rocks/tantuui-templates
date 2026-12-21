"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Table, Text, type TableColumn, type TableProps } from "@/shared/ui";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { usePerPage, useTableFit, type FitMode, type PerPage } from "@/shared/hooks/useTableFit";
import { Pagination } from "./Pagination";
import styles from "./ResponsiveTable.module.css";

export const TABLE_PAGE_SIZE = 6;

interface ResponsiveTableProps<T> extends Omit<TableProps<T>, "columns" | "dataSource" | "rowKey"> {
  columns: TableColumn<T>[];
  dataSource: T[];
  rowKey: keyof T & string;
  /** Custom card for screens below md. Defaults to the first column as the heading and the rest as label/value pairs. */
  renderCard?: (row: T, index: number) => ReactNode;
  /** Rows per page; pagination appears only when there are more rows than this. */
  pageSize?: number;
  /** Plural noun for "Showing 1–6 of 24 …" */
  noun?: string;
  /** Shown when dataSource is empty */
  empty?: ReactNode;
  /** "auto" (default): table on md and up, cards below. "cards": cards on every screen. */
  view?: "auto" | "cards";
  /** Card grid columns on wide screens when showing cards */
  cardColumns?: 2 | 3 | 4;
  /**
   * Fill the available height and size pages to it (desktop table only).
   * "screen": from the table down to the bottom of the window. "parent": the parent's height.
   * Adds a rows-per-page picker (Auto or a fixed 10 / 25 / 50); a fixed size taller than the
   * space scrolls inside the table under a sticky header, with the pager kept at the bottom.
   */
  fit?: FitMode;
  /** Remembers the rows-per-page choice in localStorage under this key. */
  perPageKey?: string;
  /** Pin the first column left and an "actions" column right while the rest scrolls sideways. Default true. */
  pinColumns?: boolean;
}

/** Pins the first column (after the checkbox column) to the left and the "actions" column to the right. */
export function pinTableColumns<T>(columns: TableColumn<T>[], selectionWidth: string | undefined): TableColumn<T>[] {
  return columns.map((c, i) => {
    if (c.fixed) return c;
    if (i === 0) return { ...c, fixed: "left", fixedOffset: selectionWidth ?? 0 };
    if (c.key === "actions" && i === columns.length - 1) return { ...c, fixed: "right", fixedOffset: 0 };
    return c;
  });
}

function cell<T>(col: TableColumn<T>, row: T, index: number): ReactNode {
  const value = col.dataIndex ? row[col.dataIndex] : undefined;
  return col.render ? col.render(value, row, index) : (value as ReactNode);
}

function DefaultCard<T>({ columns, row, index }: { columns: TableColumn<T>[]; row: T; index: number }) {
  const [head, ...rest] = columns;
  return (
    <>
      {head && <div className="tui-min-w-0">{cell(head, row, index)}</div>}
      {rest.length > 0 && (
        <dl className="tui-grid tui-grid-cols-2 tui-gap-x-3 tui-gap-y-3">
          {rest.map((c) => (
            <div key={c.key} className="tui-min-w-0 tui-flex tui-flex-col tui-gap-1">
              <dt><Text size="2xs" color="secondary">{c.title}</Text></dt>
              <dd className="tui-min-w-0">{cell(c, row, index)}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}

/**
 * TantuUI Table on md and up, a card list below md. Pages of 6 once rows exceed 6, or with `fit`
 * (desktop table or cards), pages sized to the available height plus a rows-per-page picker. The first column and an
 * "actions" column stay pinned when the table scrolls sideways.
 */
// TantuUI Table is typed for Record<string, any> rows
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ResponsiveTable<T extends Record<string, any>>({
  columns,
  dataSource,
  rowKey,
  renderCard,
  pageSize = TABLE_PAGE_SIZE,
  noun = "items",
  empty,
  view = "auto",
  cardColumns = 2,
  fit,
  perPageKey,
  pinColumns = true,
  ...tableProps
}: ResponsiveTableProps<T>) {
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const showTable = desktop && view === "auto";
  const gridCols = { 2: "", 3: "lg:tui-grid-cols-3", 4: "lg:tui-grid-cols-3 xl:tui-grid-cols-4" }[cardColumns];
  const [page, setPage] = useState(1);

  // Fit: desktop only (table or cards); phones keep the fixed page size and scroll the page.
  const fitting = !!fit && desktop && dataSource.length > 0;
  const { ref: boxRef, height: boxHeight, rows: fitRows } = useTableFit(fit, fitting, dataSource.length, showTable ? "table" : `cards-${cardColumns}`);
  const [perPage, setPerPage] = usePerPage(fit ? perPageKey : undefined, fit ? "auto" : pageSize);
  const autoRows = fitting && fitRows ? fitRows : pageSize;
  const size = !fit ? pageSize : perPage === "auto" ? autoRows : perPage;
  const changePerPage = (v: PerPage) => {
    // Keep the first row on screen when the page size changes
    const first = (Math.min(page, Math.max(1, Math.ceil(dataSource.length / size))) - 1) * size;
    setPerPage(v);
    setPage(Math.floor(first / (v === "auto" ? autoRows : v)) + 1);
  };

  const selectionWidth = tableProps.rowSelection ? tableProps.rowSelection.columnWidth ?? "48px" : undefined;
  const shownColumns = useMemo(() => (pinColumns ? pinTableColumns(columns, selectionWidth) : columns), [columns, pinColumns, selectionWidth]);

  const pageSizeNow = size;
  const paged = dataSource.length > pageSizeNow;
  const pages = Math.max(1, Math.ceil(dataSource.length / pageSizeNow));
  // Clamp when the data shrinks (e.g. a filter) so we never show an empty page
  const current = Math.min(page, pages);
  const rows = paged ? dataSource.slice((current - 1) * pageSizeNow, current * pageSizeNow) : dataSource;

  // Table only sees the current page; merge its selection with keys from other pages
  const rowSelection = tableProps.rowSelection && {
    ...tableProps.rowSelection,
    fixed: pinColumns || tableProps.rowSelection.fixed,
    onChange: (keys: (string | number)[]) => {
      const sel = tableProps.rowSelection!;
      const onPage = new Set(rows.map((r) => r[rowKey] as string | number));
      const merged = [...sel.selectedRowKeys.filter((k) => !onPage.has(k)), ...keys.filter((k) => onPage.has(k))];
      sel.onChange(merged, dataSource.filter((r) => merged.includes(r[rowKey] as string | number)));
    },
  };

  if (!dataSource.length && empty) return <>{empty}</>;

  const pager = fitting ? (
    <Pagination
      page={current}
      total={dataSource.length}
      pageSize={pageSizeNow}
      onChange={setPage}
      noun={noun}
      perPage={perPage}
      autoRows={fitRows || undefined}
      onPerPageChange={changePerPage}
    />
  ) : paged ? (
    <Pagination page={current} total={dataSource.length} pageSize={pageSizeNow} onChange={setPage} noun={noun} />
  ) : null;

  return (
    <div
      ref={boxRef}
      className={`tui-flex tui-flex-col tui-gap-3 ${fitting ? styles.fit : ""} ${fitting && fit === "parent" ? styles.fill : ""}`}
      style={fitting && boxHeight ? { height: boxHeight } : undefined}
    >
      {showTable ? (
        <div className={fitting ? styles.scroll : "tui-overflow-x-auto"}>
          <Table
            columns={shownColumns}
            dataSource={rows}
            rowKey={rowKey}
            {...tableProps}
            {...(fitting ? { stickyHeader: true, wrapperClassName: styles.wrapper } : {})}
            rowSelection={rowSelection}
          />
        </div>
      ) : (
        <div className={fitting ? styles.cards : undefined}>
          <ul data-fit-list className={`tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 ${gridCols} tui-gap-3`}>
            {rows.map((row, i) => (
              <li key={String(row[rowKey])} className="tui-flex tui-flex-col tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-white">
                {renderCard ? renderCard(row, i) : <DefaultCard columns={columns} row={row} index={i} />}
              </li>
            ))}
          </ul>
        </div>
      )}
      {pager && <div className={fitting ? `${styles.pager} ${fit === "screen" ? styles.pagerScreen : ""}` : undefined}>{pager}</div>}
    </div>
  );
}

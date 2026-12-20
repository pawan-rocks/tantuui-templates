"use client";
import { useState, type ReactNode } from "react";
import { Table, Text, type TableColumn, type TableProps } from "@/shared/ui";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { Pagination } from "./Pagination";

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

/** TantuUI Table on md and up, a card list below md. Pages of 6 on every screen size once rows exceed 6. */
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
  ...tableProps
}: ResponsiveTableProps<T>) {
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const showTable = desktop && view === "auto";
  const gridCols = { 2: "", 3: "lg:tui-grid-cols-3", 4: "lg:tui-grid-cols-3 xl:tui-grid-cols-4" }[cardColumns];
  const [page, setPage] = useState(1);
  const paged = dataSource.length > pageSize;
  const pages = Math.max(1, Math.ceil(dataSource.length / pageSize));
  // Clamp when the data shrinks (e.g. a filter) so we never show an empty page
  const current = Math.min(page, pages);
  const rows = paged ? dataSource.slice((current - 1) * pageSize, current * pageSize) : dataSource;

  // Table only sees the current page; merge its selection with keys from other pages
  const rowSelection = tableProps.rowSelection && {
    ...tableProps.rowSelection,
    onChange: (keys: (string | number)[]) => {
      const sel = tableProps.rowSelection!;
      const onPage = new Set(rows.map((r) => r[rowKey] as string | number));
      const merged = [...sel.selectedRowKeys.filter((k) => !onPage.has(k)), ...keys.filter((k) => onPage.has(k))];
      sel.onChange(merged, dataSource.filter((r) => merged.includes(r[rowKey] as string | number)));
    },
  };

  if (!dataSource.length && empty) return <>{empty}</>;

  return (
    <div className="tui-flex tui-flex-col tui-gap-3">
      {showTable ? (
        <div className="tui-overflow-x-auto">
          <Table columns={columns} dataSource={rows} rowKey={rowKey} {...tableProps} rowSelection={rowSelection} />
        </div>
      ) : (
        <ul className={`tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 ${gridCols} tui-gap-3`}>
          {rows.map((row, i) => (
            <li key={String(row[rowKey])} className="tui-flex tui-flex-col tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-white">
              {renderCard ? renderCard(row, i) : <DefaultCard columns={columns} row={row} index={i} />}
            </li>
          ))}
        </ul>
      )}
      {paged && <Pagination page={current} total={dataSource.length} pageSize={pageSize} onChange={setPage} noun={noun} />}
    </div>
  );
}

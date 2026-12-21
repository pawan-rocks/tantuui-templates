import type { ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  /** Shown as the card title on mobile instead of a label/value row. */
  primary?: boolean;
  align?: "end";
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
}

/** A real table on desktop. The same rows render as stacked cards below 768px (switched in CSS). */
export function ResponsiveTable<T>({ columns, rows, rowKey, caption }: Props<T>) {
  const primary = columns.find((c) => c.primary);
  const rest = columns.filter((c) => !c.primary);
  return (
    <div className="rtable">
      <table className="rtable__table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={c.align === "end" ? "is-end" : undefined}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)}>
              {columns.map((c) => <td key={c.key} className={c.align === "end" ? "is-end" : undefined}>{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="rtable__cards">
        {rows.map((r) => (
          <li key={rowKey(r)} className="rtable__card">
            {primary && <div className="rtable__card-title">{primary.render(r)}</div>}
            <dl>
              {rest.map((c) => (
                <div key={c.key} className="rtable__card-row">
                  <dt>{c.header}</dt>
                  <dd>{c.render(r)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

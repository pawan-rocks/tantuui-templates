import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, DatePicker, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterSelect, FilterToolbar } from "../../components/common/FilterToolbar";
import { ErrorState, EmptyState } from "../../components/common/States";
import { Icon } from "../../components/common/Icon";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { BarChart, ChartPanel } from "../../components/data-display/Charts";
import { departments, reports } from "../../data/data";
import { downloadCsv, formatMonthLabel, parseISO, toISO } from "../../lib/format";
import type { ReportDefinition } from "../../types";

const GROUPS: ReportDefinition["group"][] = ["People", "Attendance", "Leave", "Payroll"];

export function ReportsPage() {
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Reports" description="Pick a report to preview it with sample data." />
      {GROUPS.map((g) => (
        <section key={g} className="tui-flex tui-flex-col tui-gap-4" aria-labelledby={`grp-${g}`}>
          <Text as="h2" size="lg" weight="semibold" id={`grp-${g}`}>{g}</Text>
          <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2 xl:tui-grid-cols-3">
            {reports.filter((r) => r.group === g).map((r) => (
              <Link key={r.id} to={`/reports/${r.id}`} className="card report-card">
                <Text as="h3" size="md" weight="semibold">{r.title}</Text>
                <Text as="p" size="sm" color="secondary">{r.description}</Text>
                <span className="tui-flex tui-items-center tui-gap-3 tui-flex-wrap"><Text as="span" size="sm" color="link">Open report</Text><Icon name="arrowRight" size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

type Row = Record<string, string | number>;

export function ReportPreviewPage() {
  const { reportId } = useParams();
  const report = reports.find((r) => r.id === reportId);
  const [dept, setDept] = useState("");
  const [start, setStart] = useState<Date | null>(parseISO("2026-07-01"));
  const [end, setEnd] = useState<Date | null>(parseISO("2026-12-31"));

  const filtered = useMemo(() => {
    if (!report) return [];
    const s = start ? toISO(start) : "0000-00-00";
    const e = end ? toISO(end) : "9999-99-99";
    return report.rows.filter((r) => (!dept || r.department === dept) && r.date >= s && r.date <= e);
  }, [report, dept, start, end]);

  const chart = useMemo(() => {
    if (!report) return { labels: [] as string[], values: [] as number[] };
    const byMonth = new Map<string, number>();
    for (const r of filtered) byMonth.set(r.date, (byMonth.get(r.date) ?? 0) + Number(r.values[report.chartColumn]));
    const keys = [...byMonth.keys()].sort();
    return { labels: keys.map((k) => formatMonthLabel(k).split(" ")[0]), values: keys.map((k) => byMonth.get(k) ?? 0) };
  }, [filtered, report]);

  if (!report) {
    return (
      <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
        <ErrorState title="Report not found" action={<Link to="/reports"><Button variant="outline" intent="default">All reports</Button></Link>} />
      </div>
    );
  }

  const rows: Row[] = filtered.map((r, i) => ({
    id: i, month: formatMonthLabel(r.date), department: r.department,
    ...Object.fromEntries(report.valueColumns.map((c, ci) => [c, r.values[ci]])),
  }));
  const columns: DataColumn<Row>[] = [
    { key: "month", title: "Month", dataIndex: "month" },
    { key: "department", title: "Department", dataIndex: "department", sorter: true },
    ...report.valueColumns.map((c): DataColumn<Row> => ({ key: c, title: c, dataIndex: c, sorter: true, render: (v: number | string) => (typeof v === "number" ? v.toLocaleString() : v) })),
  ];

  const exportCsv = () =>
    downloadCsv(`${report.id}.csv`, [["Month", "Department", ...report.valueColumns], ...rows.map((r) => ["month", "department", ...report.valueColumns].map((k) => r[k]))]);

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title={report.title}
        description={report.description}
        breadcrumbs={[{ label: "Reports", to: "/reports" }, { label: report.title }]}
        actions={<Button variant="outline" intent="tertiary" leadingIcon={<Icon name="download" size={16} />} onClick={exportCsv} disabled={rows.length === 0}>Export CSV</Button>}
      />
      <section className="card">
        <FilterToolbar>
          <FilterSelect label="Department" allLabel="All departments" value={dept} onChange={setDept} options={departments.filter((d) => d.status === "Active").map((d) => ({ value: d.name, label: d.name }))} />
          <div className="tui-w-64"><DatePicker intent="primary" isRange rangeStart={start} rangeEnd={end} onRangeChange={(s, e) => { setStart(s); setEnd(e); }} presets={false} placeholder="Date range" /></div>
        </FilterToolbar>
        {rows.length === 0 ? <EmptyState title="No data for these filters" description="Widen the date range or pick another department." /> : (
          <div className="tui-p-5">
            <ChartPanel title={report.valueColumns[report.chartColumn]} description="Total per month for the current filters">
              <BarChart labels={chart.labels} values={chart.values} name={report.valueColumns[report.chartColumn]} />
            </ChartPanel>
          </div>
        )}
      </section>
      <section className="card">
        <DataTable<Row> columns={columns} rows={rows} rowKey="id" pageSize={10} noun="rows" emptyTitle="No rows" />
      </section>
      <Text as="p" size="xs" color="secondary">Sample data for illustration. CSV export is generated in your browser.</Text>
    </div>
  );
}

import { useState, type CSSProperties } from "react";
import { Button, Text } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { TabbedLayout, TabsActions } from "../../components/common/Tabs";
import { StatCard } from "../../components/common/StatCard";
import { EmployeeAvatar } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer } from "../../components/common/Overlays";
import { DemoNotice, KeyValues } from "../../components/common/Forms";
import { Icon } from "../../components/common/Icon";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { payrollPeriods, payrollRuns, payslips, salaryStructures } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { formatCurrency, formatCurrencyCompact, fullName } from "../../lib/format";
import { useMockLoading } from "../../lib/hooks";
import type { Employee, PayrollRun, Payslip } from "../../types";

export function PayrollLayout() {
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Payroll" description="Sample payroll runs, salary structures and payslips." />
      <DemoNotice>UI demonstration only. Figures are illustrative; no payroll is calculated or paid.</DemoNotice>
      <TabbedLayout
        label="Payroll sections"
        items={[
          { to: "/payroll", label: "Overview" },
          { to: "/payroll/structures", label: "Salary structures" },
          { to: "/payroll/payslips", label: "Payslips" },
        ]}
      />
    </div>
  );
}

export function PayrollOverviewPage() {
  const loading = useMockLoading(350);
  const [period, setPeriod] = useState(payrollPeriods[0]);
  const [selected, setSelected] = useState<PayrollRun | null>(null);
  const run = payrollRuns.find((r) => r.period === period) ?? payrollRuns[0];

  const cols: DataColumn<PayrollRun>[] = [
    { key: "period", title: "Period", dataIndex: "period" },
    { key: "employees", title: "Employees", dataIndex: "employees", sorter: true },
    { key: "gross", title: "Gross", dataIndex: "gross", sorter: true, render: (v: number) => formatCurrency(v) },
    { key: "net", title: "Net", dataIndex: "net", sorter: true, render: (v: number) => formatCurrency(v) },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
    { key: "a", title: "", align: "right", render: (_, r) => <Button size="sm" variant="plain" intent="tertiary" onClick={(e) => { e.stopPropagation(); setSelected(r); }}>Details</Button> },
  ];

  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <TabsActions>
        <div className="tabs-bar__field">
          <Text as="span" size="sm" color="secondary">Payroll period</Text>
          <Select inline value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Payroll period" size="md" variant="outline">
            {payrollPeriods.map((p) => <option key={p}>{p}</option>)}
          </Select>
        </div>
      </TabsActions>
      <div className="tui-grid tui-gap-4 tui-grid-cols-2 xl:tui-grid-cols-4">
        <StatCard label="Employees in run" value={run.employees} icon="people" />
        <StatCard label="Gross pay" value={formatCurrencyCompact(run.gross)} icon="payroll" tone="info" />
        <StatCard label="Deductions" value={formatCurrencyCompact(run.deductions)} icon="reports" tone="warning" />
        <StatCard label="Net pay" value={formatCurrencyCompact(run.net)} icon="check" tone="success" />
      </div>
      <section className="card">
        <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">Payroll runs</Text></div>
        <DataTable<PayrollRun> columns={cols} rows={payrollRuns} rowKey="id" loading={loading} noun="runs" onRowClick={setSelected} />
      </section>
      <DetailDrawer isOpen={!!selected} onClose={() => setSelected(null)} title={selected ? `${selected.period} payroll` : ""} subtitle={selected?.status}>
        {selected && (
          <KeyValues items={[
            { label: "Employees", value: selected.employees },
            { label: "Gross pay", value: formatCurrency(selected.gross) },
            { label: "Deductions", value: formatCurrency(selected.deductions) },
            { label: "Net pay", value: formatCurrency(selected.net) },
            { label: "Status", value: <StatusBadge status={selected.status} /> },
          ]} />
        )}
      </DetailDrawer>
    </div>
  );
}

export function SalaryStructuresPage() {
  return (
    <div className="tui-grid tui-gap-4 tui-grid-cols-1 md:tui-grid-cols-2">
      {salaryStructures.map((s) => (
        <section key={s.id} className="card">
          <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">{s.name}</Text><Text as="span" size="sm" color="secondary">Grade {s.grade} · {s.employees} employees</Text></div>
          <div className="tui-p-5 tui-flex tui-flex-col">
            <div className="salary-bar tui-mb-3" role="img" aria-label={s.components.map((c) => `${c.label} ${c.percent}%`).join(", ")}>
              {s.components.map((c, i) => <span key={c.label} className={`salary-bar__seg series-${i}`} style={{ "--value": c.percent } as CSSProperties} />)}
            </div>
            <ul className="legend legend--list">
              {s.components.map((c, i) => (
                <li key={c.label} className="legend__item"><span className={`legend__swatch series-${i}`} />{c.label} <strong>{c.percent}%</strong></li>
              ))}
            </ul>
            <Text as="p" size="xs" color="secondary">Percentages of total compensation, illustrative only.</Text>
          </div>
        </section>
      ))}
    </div>
  );
}

type PayslipRow = Payslip & { employee: Employee; name: string };

export function PayslipsPage() {
  const { getEmployee } = useDemoData();
  const [reveal, setReveal] = useState(false);
  const [note, setNote] = useState("");
  const rows: PayslipRow[] = payslips.flatMap((p) => {
    const employee = getEmployee(p.employeeId);
    return employee ? [{ ...p, employee, name: fullName(employee) }] : [];
  });
  const cols: DataColumn<PayslipRow>[] = [
    { key: "name", title: "Employee", dataIndex: "name", sorter: true, prefix: (r) => <EmployeeAvatar name={r.name} />, subtitle: (r) => r.employee.designation },
    { key: "period", title: "Period", dataIndex: "period", sorter: true },
    { key: "net", title: "Net amount", dataIndex: "net", sorter: true, render: (v: number) => (reveal ? formatCurrency(v) : <span className="masked" aria-label="Hidden amount">••••••</span>) },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
    { key: "a", title: "", align: "right", render: (_, r) => <Button size="sm" variant="plain" intent="tertiary" leadingIcon={<Icon name="download" size={16} />} onClick={() => setNote(`Download is a placeholder in this template (${r.name}, ${r.period}).`)}>PDF</Button> },
  ];
  return (
    <section className="card">
      <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4">
        <Text as="h2" size="md" weight="semibold">Payslips</Text>
        <Button size="sm" variant="outline" intent="default" leadingIcon={<Icon name={reveal ? "eyeOff" : "eye"} size={16} />} onClick={() => setReveal(!reveal)}>
          {reveal ? "Hide amounts" : "Show amounts"}
        </Button>
      </div>
      {note && <div className="tui-p-5"><div className="banner" role="status">{note}</div></div>}
      <DataTable<PayslipRow> columns={cols} rows={rows} rowKey="id" noun="payslips" />
    </section>
  );
}

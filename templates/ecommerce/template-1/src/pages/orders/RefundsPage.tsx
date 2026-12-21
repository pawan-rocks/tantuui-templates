import { Link } from "react-router-dom";
import { EmptyState } from "../../components/common/EmptyState";
import { StatusPill } from "../../components/common/OrderStatus";
import { PageHeader } from "../../components/common/PageHeader";
import { ResponsiveTable, type Column } from "../../components/common/ResponsiveTable";
import { refunds } from "../../data/account";
import { formatPrice } from "../../hooks/format";
import type { Refund } from "../../types";

const INTENT = { processing: "warning", completed: "success", failed: "danger" } as const;
const LABEL = { processing: "Processing", completed: "Completed", failed: "Failed" } as const;

const columns: Column<Refund>[] = [
  { key: "id", header: "Refund", primary: true, render: (r) => `#${r.id}` },
  { key: "order", header: "Order", render: (r) => <Link to={`/account/orders/${r.orderId}`}>#{r.orderId}</Link> },
  { key: "method", header: "Refunded to", render: (r) => r.method },
  { key: "date", header: "Date", render: (r) => r.date },
  { key: "amount", header: "Amount", align: "end", render: (r) => formatPrice(r.amount) },
  { key: "status", header: "Status", align: "end", render: (r) => <StatusPill label={LABEL[r.status]} intent={INTENT[r.status]} /> },
];

export function RefundsPage() {
  return (
    <>
      <PageHeader title="Refunds" description="Refunds reach your original payment method in 5 to 7 business days." crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Refunds" }]} />
      {refunds.length === 0 ? <EmptyState icon="wallet" title="No refunds" /> : <ResponsiveTable caption="Refunds" columns={columns} rows={refunds} rowKey={(r) => r.id} />}
    </>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Select } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { OrderStatus } from "../../components/common/OrderStatus";
import { Icon, type IconName } from "../../components/common/Icon";
import { PageHeader } from "../../components/common/PageHeader";
import { Pagination } from "../../components/common/Pagination";
import { ResponsiveTable, type Column } from "../../components/common/ResponsiveTable";
import { orders } from "../../data/account";
import { productById } from "../../data/products";
import { formatPrice } from "../../hooks/format";
import type { Order, OrderState } from "../../types";

const PAGE = 4;
const itemsCell = (o: Order) => (
  <ul className="order-items">
    {o.items.map((i) => {
      const p = productById(i.productId);
      return p ? <li key={i.productId}><span className="order-items__thumb" data-tone={p.tone} aria-hidden="true"><img src={p.image} alt="" /></span>{p.name}</li> : null;
    })}
  </ul>
);

export const orderColumns: Column<Order>[] = [
  { key: "id", header: "Order", primary: true, render: (o) => <Link to={`/account/orders/${o.id}`}>#{o.id}</Link> },
  { key: "date", header: "Placed on", render: (o) => o.date },
  { key: "items", header: "Items", render: (o) => itemsCell(o) },
  { key: "status", header: "Status", render: (o) => <OrderStatus state={o.state} /> },
  { key: "total", header: "Total", align: "end", render: (o) => formatPrice(o.total) },
  { key: "act", header: "Actions", align: "end", render: (o) => <Link to={`/account/orders/${o.id}`}><Button size="xs" variant="outline">View</Button></Link> },
];

const stat = (icon: IconName, value: string | number, label: string) => (
  <li key={label} className="stat"><span className="stat__icon"><Icon name={icon} size={22} /></span><div><strong>{value}</strong><small>{label}</small></div></li>
);

export function OrdersPage() {
  const [status, setStatus] = useState<"all" | OrderState>("all");
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => orders.filter((o) => status === "all" || o.state === status), [status]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);
  return (
    <>
      <PageHeader
        title="My Orders"
        crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Orders" }]}
        actions={
          <Select size="sm" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1); }}>
            <option value="all">All orders</option>
            <option value="out-for-delivery">Out for delivery</option>
            <option value="shipped">In transit</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="returned">Returned</option>
          </Select>
        }
      />
      <ul className="stat-row" aria-label="Order summary">
        {stat("package", orders.length, "Total orders")}
        {stat("truck", orders.filter((o) => o.state === "shipped" || o.state === "out-for-delivery").length, "In transit")}
        {stat("check", orders.filter((o) => o.state === "delivered").length, "Delivered")}
        {stat("wallet", formatPrice(orders.filter((o) => o.state !== "cancelled").reduce((s, o) => s + o.total, 0)), "Total spent")}
      </ul>
      {rows.length === 0 ? (
        <EmptyState icon="package" title="No orders found" text="No orders match this status." />
      ) : (
        <>
          <ResponsiveTable caption="Orders" columns={orderColumns} rows={rows} rowKey={(o) => o.id} />
          <Pagination page={page} pageCount={pageCount} onChange={setPage} />
        </>
      )}
    </>
  );
}

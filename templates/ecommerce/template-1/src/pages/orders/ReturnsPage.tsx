import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, FormField, Select, Textarea } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Icon";
import { StatusPill } from "../../components/common/OrderStatus";
import { Modal } from "../../components/common/Overlays";
import { PageHeader } from "../../components/common/PageHeader";
import { ResponsiveTable, type Column } from "../../components/common/ResponsiveTable";
import { useToast } from "../../components/common/Toast";
import { orders, returns as seed } from "../../data/account";
import { productById } from "../../data/products";
import type { ReturnRequest } from "../../types";

const LABEL = { requested: "Requested", "picked-up": "Picked up", completed: "Completed", rejected: "Rejected" } as const;
const INTENT = { requested: "info", "picked-up": "warning", completed: "success", rejected: "danger" } as const;

const columns: Column<ReturnRequest>[] = [
  { key: "id", header: "Return", primary: true, render: (r) => `#${r.id}` },
  { key: "order", header: "Order", render: (r) => <Link to={`/account/orders/${r.orderId}`}>#{r.orderId}</Link> },
  { key: "product", header: "Item", render: (r) => productById(r.productId)?.name ?? r.productId },
  { key: "reason", header: "Reason", render: (r) => r.reason },
  { key: "date", header: "Requested", render: (r) => r.date },
  { key: "status", header: "Status", align: "end", render: (r) => <StatusPill label={LABEL[r.status]} intent={INTENT[r.status]} /> },
];

export function ReturnsPage() {
  const [list, setList] = useState<ReturnRequest[]>(seed);
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const eligible = orders.filter((o) => o.state === "delivered");

  return (
    <>
      <PageHeader title="Returns" description="Items can be returned within 7 days of delivery." crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Returns" }]} actions={<Button intent="primary" onClick={() => setOpen(true)} leadingIcon={<Icon name="refresh" size={16} />}>Request return</Button>} />
      {list.length === 0 ? <EmptyState icon="refresh" title="No returns yet" /> : <ResponsiveTable caption="Returns" columns={columns} rows={list} rowKey={(r) => r.id} />}
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Request a return" footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" form="return-form" intent="primary">Submit request</Button></>}>
        <form
          id="return-form"
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const order = orders.find((o) => o.id === f.get("order"));
            if (!order) return;
            setList((p) => [{ id: `RT${5000 + p.length + 1}`, orderId: order.id, productId: order.items[0].productId, reason: String(f.get("reason")), date: "Today", status: "requested" }, ...p]);
            setOpen(false);
            toast.show("Return requested");
          }}
        >
          <FormField label="Order" required htmlFor="r-order">
            <Select id="r-order" name="order" required placeholder="Select an order">{eligible.map((o) => <option key={o.id} value={o.id}>#{o.id}</option>)}</Select>
          </FormField>
          <FormField label="Reason" required htmlFor="r-reason">
            <Select id="r-reason" name="reason" required placeholder="Select a reason"><option>Size or fit issue</option><option>Damaged or defective</option><option>Not as described</option><option>Changed my mind</option></Select>
          </FormField>
          <FormField label="Comments" htmlFor="r-note"><Textarea id="r-note" name="note" rows={3} /></FormField>
        </form>
      </Modal>
    </>
  );
}

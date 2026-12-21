import { useState } from "react";
import { Button, Input, FormField, Pill } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Icon";
import { Modal } from "../../components/common/Overlays";
import { PageHeader } from "../../components/common/PageHeader";
import { useToast } from "../../components/common/Toast";
import { savedPayments } from "../../data/account";

export function PaymentsPage() {
  const [list, setList] = useState(savedPayments);
  const [adding, setAdding] = useState(false);
  const toast = useToast();
  return (
    <>
      <PageHeader title="Payment Methods" crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Payments" }]} actions={<Button intent="primary" onClick={() => setAdding(true)} leadingIcon={<Icon name="plus" size={16} />}>Add method</Button>} />
      {list.length === 0 ? (
        <EmptyState icon="card" title="No saved payment methods" />
      ) : (
        <ul className="pay-list">
          {list.map((m) => (
            <li key={m.id} className="card pay-list__item">
              <span className="payment-method__icon"><Icon name={m.kind === "card" ? "card" : "wallet"} size={20} /></span>
              <div><strong>{m.title}</strong><small>{m.subtitle}</small></div>
              {m.isDefault && <Pill label="Default" intent="primary" variant="subtle" size="xs" />}
              <Button size="xs" variant="plain" intent="danger" onClick={() => { setList((p) => p.filter((x) => x.id !== m.id)); toast.show("Payment method removed", "info"); }} leadingIcon={<Icon name="trash" size={14} />}>Remove</Button>
            </li>
          ))}
        </ul>
      )}
      <Modal isOpen={adding} onClose={() => setAdding(false)} title="Add UPI ID" footer={<><Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button><Button type="submit" form="add-upi" intent="primary">Save</Button></>}>
        <form id="add-upi" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("upi") ?? "").trim(); if (v) setList((p) => [...p, { id: `sp${Date.now()}`, title: v, subtitle: "UPI ID", kind: "upi" as const }]); setAdding(false); toast.show("Payment method saved"); }}>
          <FormField label="UPI ID" required htmlFor="upi"><Input id="upi" name="upi" required placeholder="name@bank" /></FormField>
        </form>
      </Modal>
    </>
  );
}

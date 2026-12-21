import { useState } from "react";
import { Button } from "@tantuui/react";
import { AddressCard } from "../../components/checkout/AddressCard";
import { EmptyState } from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Icon";
import { Modal } from "../../components/common/Overlays";
import { PageHeader } from "../../components/common/PageHeader";
import { useToast } from "../../components/common/Toast";
import { addresses as seed } from "../../data/account";
import type { Address } from "../../types";
import { AddressForm } from "../checkout/AddressPage";

export function AddressesPage() {
  const [list, setList] = useState<Address[]>(seed);
  const [adding, setAdding] = useState(false);
  const toast = useToast();
  return (
    <>
      <PageHeader title="My Addresses" crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Addresses" }]} actions={<Button intent="primary" onClick={() => setAdding(true)} leadingIcon={<Icon name="plus" size={16} />}>Add address</Button>} />
      {list.length === 0 ? (
        <EmptyState icon="pin" title="No saved addresses" text="Add one to check out faster." />
      ) : (
        <div className="card-grid">
          {list.map((a) => (
            <AddressCard
              key={a.id}
              address={a}
              actions={
                <>
                  {!a.isDefault && <Button size="xs" variant="outline" onClick={() => { setList((p) => p.map((x) => ({ ...x, isDefault: x.id === a.id }))); toast.show("Default address updated", "info"); }}>Make default</Button>}
                  <Button size="xs" variant="plain" intent="danger" onClick={() => { setList((p) => p.filter((x) => x.id !== a.id)); toast.show("Address removed", "info"); }} leadingIcon={<Icon name="trash" size={14} />}>Delete</Button>
                </>
              }
            />
          ))}
        </div>
      )}
      <Modal isOpen={adding} onClose={() => setAdding(false)} title="Add new address" footer={<><Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button><Button type="submit" form="account-address" intent="primary">Save address</Button></>}>
        <AddressForm id="account-address" onSave={(a) => { setList((p) => [...p, a]); setAdding(false); toast.show("Address saved"); }} />
      </Modal>
    </>
  );
}

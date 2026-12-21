import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, FormField, Input, Text } from "@tantuui/react";
import { AddressCard } from "../../components/checkout/AddressCard";
import { Icon } from "../../components/common/Icon";
import { Modal } from "../../components/common/Overlays";
import { addresses as seed } from "../../data/account";
import { useCart } from "../../hooks/useCart";
import type { Address } from "../../types";
import { CheckoutFrame, CheckoutSummary } from "./shared";

export function AddressForm({ onSave, id }: { onSave: (a: Address) => void; id: string }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    onSave({ id: `addr-${Date.now()}`, label: v("label") || "Other", name: v("name"), phone: v("phone"), line1: v("line1"), city: v("city"), state: v("state"), pincode: v("pincode") });
  };
  return (
    <form id={id} className="form-grid" onSubmit={submit}>
      <FormField label="Label" htmlFor="a-label"><Input id="a-label" name="label" placeholder="Home, Office..." /></FormField>
      <FormField label="Full name" required htmlFor="a-name"><Input id="a-name" name="name" required autoComplete="name" /></FormField>
      <FormField label="Phone" required htmlFor="a-phone"><Input id="a-phone" name="phone" required type="tel" autoComplete="tel" /></FormField>
      <FormField label="Pincode" required htmlFor="a-pin"><Input id="a-pin" name="pincode" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="postal-code" /></FormField>
      <div className="form-grid__full"><FormField label="Address" required htmlFor="a-line"><Input id="a-line" name="line1" required autoComplete="address-line1" /></FormField></div>
      <FormField label="City" required htmlFor="a-city"><Input id="a-city" name="city" required autoComplete="address-level2" /></FormField>
      <FormField label="State" required htmlFor="a-state"><Input id="a-state" name="state" required autoComplete="address-level1" /></FormField>
    </form>
  );
}

export function AddressPage() {
  const { checkout, setCheckout } = useCart();
  const [list, setList] = useState<Address[]>(seed);
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  return (
    <CheckoutFrame summary={<CheckoutSummary />}>
      <Text as="h1" size="2xl" weight="bold">Delivery Address</Text>
      <div className="stack" role="radiogroup" aria-label="Saved addresses">
        {list.map((a) => <AddressCard key={a.id} address={a} selected={checkout.addressId === a.id} onSelect={() => setCheckout({ addressId: a.id })} />)}
      </div>
      <Button variant="outline" onClick={() => setAdding(true)} leadingIcon={<Icon name="plus" size={16} />}>Add new address</Button>
      <div className="step-actions">
        <Button variant="plain" onClick={() => navigate("/cart")}>Back to cart</Button>
        <Button size="lg" intent="primary" onClick={() => navigate("/checkout/shipping")}>Deliver to this address</Button>
      </div>
      <Modal isOpen={adding} onClose={() => setAdding(false)} title="Add new address" footer={<><Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button><Button type="submit" form="new-address" intent="primary">Save address</Button></>}>
        <AddressForm id="new-address" onSave={(a) => { setList((p) => [...p, a]); setCheckout({ addressId: a.id }); setAdding(false); }} />
      </Modal>
    </CheckoutFrame>
  );
}

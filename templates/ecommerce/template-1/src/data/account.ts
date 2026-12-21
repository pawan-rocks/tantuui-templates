import type { Address, Order, PaymentMethodInfo, Refund, ReturnRequest, ShippingOption } from "../types";

export const addresses: Address[] = [
  { id: "home", label: "Home", name: "Pawan Kumar", line1: "B-203, Green Avenue, Sector 62", city: "Noida", state: "Uttar Pradesh", pincode: "201301", phone: "+91 98765 43210", isDefault: true },
  { id: "office", label: "Office", name: "Pawan Kumar", line1: "Tech Park, Sector 62", city: "Noida", state: "Uttar Pradesh", pincode: "201309", phone: "+91 98765 43210" },
];

export const paymentMethods: PaymentMethodInfo[] = [
  { id: "card", kind: "card", title: "Credit / Debit Card", subtitle: "Visa, Mastercard, RuPay" },
  { id: "upi", kind: "upi", title: "UPI", subtitle: "Pay with any UPI app" },
  { id: "netbanking", kind: "netbanking", title: "Net Banking", subtitle: "All major banks" },
  { id: "cod", kind: "cod", title: "Cash on Delivery", subtitle: "Pay when it arrives" },
];

export const savedPayments = [
  { id: "sp1", title: "Visa ending 4242", subtitle: "Expires 08/28", kind: "card" as const, isDefault: true },
  { id: "sp2", title: "pawan@upi", subtitle: "UPI ID", kind: "upi" as const },
];

export const shippingOptions: ShippingOption[] = [
  { id: "standard", title: "Standard Delivery", eta: "4 to 6 days", price: 0 },
  { id: "express", title: "Express Delivery", eta: "2 to 3 days", price: 149 },
  { id: "same-day", title: "Same Day Delivery", eta: "Today before 9 PM", price: 249 },
];

const steps = (done: number) =>
  [
    { label: "Order Placed", at: "20 Dec 2025, 10:24 AM" },
    { label: "Packed", at: "20 Dec 2025, 02:10 PM" },
    { label: "Shipped", at: "21 Dec 2025, 08:00 AM" },
    { label: "Out for Delivery", at: "22 Dec 2025, 09:00 AM" },
    { label: "Delivered", at: "22 Dec 2025, 07:00 PM" },
  ].map((s, i) => (i <= done ? s : { label: s.label, note: "Expected soon" }));

export const orders: Order[] = [
  { id: "TS102034", date: "20 Dec 2025", state: "out-for-delivery", total: 5998, items: [{ productId: "running-sneakers", qty: 1 }, { productId: "casual-tshirt", qty: 1 }], paymentTitle: "Visa ending 4242", addressId: "home", steps: steps(3), currentStep: 3, eta: "22 Dec 2025, 07:00 PM" },
  { id: "TS102033", date: "14 Dec 2025", state: "shipped", total: 2999, items: [{ productId: "wireless-headphones", qty: 1 }], paymentTitle: "UPI", addressId: "home", steps: steps(2), currentStep: 2, eta: "24 Dec 2025" },
  { id: "TS102032", date: "02 Dec 2025", state: "delivered", total: 4499, items: [{ productId: "smart-watch", qty: 1 }], paymentTitle: "Visa ending 4242", addressId: "office", steps: steps(4), currentStep: 4 },
  { id: "TS102031", date: "18 Nov 2025", state: "cancelled", total: 1999, items: [{ productId: "classic-backpack", qty: 1 }], paymentTitle: "Cash on Delivery", addressId: "home", steps: [{ label: "Order Placed", at: "18 Nov 2025" }, { label: "Cancelled", at: "18 Nov 2025" }], currentStep: 1 },
  { id: "TS102030", date: "05 Nov 2025", state: "returned", total: 799, items: [{ productId: "yoga-mat", qty: 1 }], paymentTitle: "UPI", addressId: "home", steps: steps(4), currentStep: 4 },
];

export const returns: ReturnRequest[] = [
  { id: "RT5001", orderId: "TS102030", productId: "yoga-mat", reason: "Size not as expected", date: "10 Nov 2025", status: "completed" },
  { id: "RT5002", orderId: "TS102032", productId: "smart-watch", reason: "Strap uncomfortable", date: "18 Dec 2025", status: "picked-up" },
];

export const refunds: Refund[] = [
  { id: "RF9001", orderId: "TS102030", amount: 799, method: "UPI", date: "14 Nov 2025", status: "completed" },
  { id: "RF9002", orderId: "TS102031", amount: 1999, method: "Cash on Delivery (store credit)", date: "19 Nov 2025", status: "completed" },
  { id: "RF9003", orderId: "TS102032", amount: 4499, method: "Visa ending 4242", date: "20 Dec 2025", status: "processing" },
];

export type Tone = "brand-primary" | "brand-pink" | "info" | "teal" | "orange" | "rose" | "indigo" | "mint" | "warning";

export interface Category {
  id: string;
  name: string;
  emoji: string;
  tone: Tone;
  count: number;
  children: string[];
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  emoji: string;
  /** Photo URL (served from public/products). Falls back to the emoji tile if it fails to load. */
  image: string;
  /** Larger photo used only for the zoom views. */
  imageLarge: string;
  tone: Tone;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  colors: string[];
  sizes: string[];
  tags: string[];
  stock: number;
  description: string;
  highlights: string[];
  specs: Record<string, string>;
  reviews: Review[];
  dealEndsIn?: string;
}

export interface CartLine {
  productId: string;
  qty: number;
  color?: string;
  size?: string;
}

export interface Address {
  id: string;
  label: string;
  name: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  isDefault?: boolean;
}

export type PaymentKind = "card" | "upi" | "netbanking" | "cod";
export interface PaymentMethodInfo {
  id: string;
  kind: PaymentKind;
  title: string;
  subtitle: string;
}

export interface ShippingOption {
  id: string;
  title: string;
  eta: string;
  price: number;
}

export type OrderState = "placed" | "packed" | "shipped" | "out-for-delivery" | "delivered" | "cancelled" | "returned";

export interface TimelineStep {
  label: string;
  at?: string;
  note?: string;
}

export interface Order {
  id: string;
  date: string;
  state: OrderState;
  total: number;
  items: { productId: string; qty: number }[];
  paymentTitle: string;
  addressId: string;
  steps: TimelineStep[];
  currentStep: number;
  eta?: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  productId: string;
  reason: string;
  date: string;
  status: "requested" | "picked-up" | "completed" | "rejected";
}

export interface Refund {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  date: string;
  status: "processing" | "completed" | "failed";
}

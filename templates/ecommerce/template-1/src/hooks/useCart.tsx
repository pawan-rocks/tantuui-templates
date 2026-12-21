import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { coupons } from "../data/content";
import { productById } from "../data/products";
import type { CartLine, Product } from "../types";
import { usePersistentState } from "./usePersistentState";

export interface CheckoutDraft {
  addressId: string;
  shippingId: string;
  paymentId: string;
}

export interface DetailedLine extends CartLine {
  product: Product;
  lineTotal: number;
}

interface StoreState {
  lines: DetailedLine[];
  count: number;
  subtotal: number;
  savings: number;
  discount: number;
  coupon: string | null;
  addToCart: (productId: string, opts?: { qty?: number; color?: string; size?: string }) => void;
  setQty: (index: number, qty: number) => void;
  removeLine: (index: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  wishlist: string[];
  toggleWishlist: (id: string) => boolean;
  compare: string[];
  toggleCompare: (id: string) => boolean;
  checkout: CheckoutDraft;
  setCheckout: (patch: Partial<CheckoutDraft>) => void;
}

const Ctx = createContext<StoreState | null>(null);
const MAX_COMPARE = 4;

const seedCart: CartLine[] = [
  { productId: "running-sneakers", qty: 1, color: "Navy", size: "9" },
  { productId: "casual-tshirt", qty: 1, color: "Violet", size: "M" },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = usePersistentState<CartLine[]>("tantustore.cart", seedCart);
  const [coupon, setCoupon] = usePersistentState<string | null>("tantustore.coupon", null);
  const [wishlist, setWishlist] = usePersistentState<string[]>("tantustore.wishlist", ["wireless-headphones", "smart-watch", "classic-backpack"]);
  const [compare, setCompare] = usePersistentState<string[]>("tantustore.compare", ["running-sneakers", "smart-watch"]);
  const [checkout, setCheckoutState] = usePersistentState<CheckoutDraft>("tantustore.checkout", { addressId: "home", shippingId: "standard", paymentId: "card" });

  const lines = useMemo<DetailedLine[]>(
    () =>
      cart.flatMap((l) => {
        const product = productById(l.productId);
        return product ? [{ ...l, product, lineTotal: product.price * l.qty }] : [];
      }),
    [cart],
  );

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const savings = lines.reduce((s, l) => s + (l.product.mrp - l.product.price) * l.qty, 0);
  const discount = coupon && coupons[coupon] ? Math.round((subtotal * coupons[coupon].pct) / 100) : 0;
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const addToCart = useCallback<StoreState["addToCart"]>((productId, opts = {}) => {
    const { qty = 1, color, size } = opts;
    setCart((prev) => {
      const i = prev.findIndex((l) => l.productId === productId && l.color === color && l.size === size);
      if (i >= 0) return prev.map((l, idx) => (idx === i ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { productId, qty, color, size }];
    });
  }, [setCart]);

  const setQty = useCallback((index: number, qty: number) => {
    setCart((prev) => prev.map((l, i) => (i === index ? { ...l, qty: Math.min(10, Math.max(1, qty)) } : l)));
  }, [setCart]);
  const removeLine = useCallback((index: number) => setCart((prev) => prev.filter((_, i) => i !== index)), [setCart]);
  const clearCart = useCallback(() => { setCart([]); setCoupon(null); }, [setCart, setCoupon]);

  const applyCoupon = useCallback((raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) return { ok: false, message: "Enter a coupon code." };
    if (!coupons[code]) return { ok: false, message: "This coupon is not valid." };
    setCoupon(code);
    return { ok: true, message: `${code} applied: ${coupons[code].label}.` };
  }, [setCoupon]);
  const removeCoupon = useCallback(() => setCoupon(null), [setCoupon]);

  const toggleWishlist = useCallback((id: string) => {
    const has = wishlist.includes(id);
    setWishlist(has ? wishlist.filter((x) => x !== id) : [...wishlist, id]);
    return !has;
  }, [wishlist, setWishlist]);

  const toggleCompare = useCallback((id: string) => {
    if (compare.includes(id)) { setCompare(compare.filter((x) => x !== id)); return true; }
    if (compare.length >= MAX_COMPARE) return false;
    setCompare([...compare, id]);
    return true;
  }, [compare, setCompare]);

  const setCheckout = useCallback((patch: Partial<CheckoutDraft>) => setCheckoutState((p) => ({ ...p, ...patch })), [setCheckoutState]);

  const value: StoreState = {
    lines, count, subtotal, savings, discount, coupon,
    addToCart, setQty, removeLine, clearCart, applyCoupon, removeCoupon,
    wishlist, toggleWishlist, compare, toggleCompare, checkout, setCheckout,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): StoreState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside <StoreProvider>");
  return ctx;
}

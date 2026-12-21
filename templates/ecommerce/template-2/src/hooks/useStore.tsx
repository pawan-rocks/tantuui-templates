import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { productById, type Product } from "../data/catalog";

export interface CartLine { productId: string; qty: number; color: string; size: string }
export interface DetailedLine extends CartLine { product: Product; lineTotal: number }
export interface PlacedOrder { id: string; total: number; count: number; placedAt: string; address: string }

const COUPONS: Record<string, number> = { TANTU10: 10, FIRST15: 15 };
const SHIPPING_FREE_ABOVE = 1999;
const SHIPPING_FEE = 99;

function usePersistent<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  }, [key, value]);
  return [value, setValue] as const;
}

interface StoreState {
  lines: DetailedLine[];
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: string | null;
  add: (productId: string, opts: { color: string; size: string; qty?: number }) => void;
  setQty: (index: number, qty: number) => void;
  remove: (index: number) => void;
  clear: () => void;
  applyCoupon: (code: string) => boolean;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  lastOrder: PlacedOrder | null;
  placeOrder: (address: string, extra?: number) => PlacedOrder;
  toast: string | null;
  notify: (message: string) => void;
}

const Ctx = createContext<StoreState | null>(null);

const seed: CartLine[] = [
  { productId: "belted-wrap-dress", qty: 1, color: "Lavender", size: "M" },
  { productId: "denim-jacket", qty: 1, color: "Denim", size: "S" },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = usePersistent<CartLine[]>("tantustore-classic.cart", seed);
  const [coupon, setCoupon] = usePersistent<string | null>("tantustore-classic.coupon", null);
  const [wishlist, setWishlist] = usePersistent<string[]>("tantustore-classic.wishlist", ["floral-midi-dress", "knit-sweater", "tote-bag"]);
  const [lastOrder, setLastOrder] = usePersistent<PlacedOrder | null>("tantustore-classic.order", null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const lines = useMemo<DetailedLine[]>(
    () => cart.flatMap((l) => {
      const product = productById(l.productId);
      return product ? [{ ...l, product, lineTotal: product.price * l.qty }] : [];
    }),
    [cart],
  );

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const pct = coupon ? COUPONS[coupon] ?? 0 : 0;
  const discount = Math.round((subtotal * pct) / 100);
  const shipping = lines.length === 0 || subtotal - discount >= SHIPPING_FREE_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;

  const notify = useCallback((message: string) => setToast(message), []);

  const add: StoreState["add"] = useCallback((productId, { color, size, qty = 1 }) => {
    setCart((c) => {
      const i = c.findIndex((l) => l.productId === productId && l.color === color && l.size === size);
      if (i === -1) return [...c, { productId, qty, color, size }];
      return c.map((l, n) => (n === i ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
    });
    setToast("Added to cart");
  }, [setCart]);

  const setQty = useCallback((index: number, qty: number) => {
    setCart((c) => c.map((l, n) => (n === index ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)));
  }, [setCart]);
  const remove = useCallback((index: number) => setCart((c) => c.filter((_, n) => n !== index)), [setCart]);
  const clear = useCallback(() => { setCart([]); setCoupon(null); }, [setCart, setCoupon]);

  const applyCoupon = useCallback((code: string) => {
    const key = code.trim().toUpperCase();
    if (!(key in COUPONS)) return false;
    setCoupon(key);
    return true;
  }, [setCoupon]);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  }, [setWishlist]);

  const placeOrder = useCallback((address: string, extra = 0) => {
    const order: PlacedOrder = {
      id: `#TS${100000 + Math.floor(Math.random() * 899999)}`,
      total: total + extra,
      count: lines.reduce((s, l) => s + l.qty, 0),
      placedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      address,
    };
    setLastOrder(order);
    clear();
    return order;
  }, [total, lines, setLastOrder, clear]);

  const value = useMemo<StoreState>(() => ({
    lines, count: lines.reduce((s, l) => s + l.qty, 0), subtotal, discount, shipping, total, coupon,
    add, setQty, remove, clear, applyCoupon, wishlist, toggleWishlist, lastOrder, placeOrder, toast, notify,
  }), [lines, subtotal, discount, shipping, total, coupon, add, setQty, remove, clear, applyCoupon, wishlist, toggleWishlist, lastOrder, placeOrder, toast, notify]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export const FREE_SHIPPING_ABOVE = SHIPPING_FREE_ABOVE;

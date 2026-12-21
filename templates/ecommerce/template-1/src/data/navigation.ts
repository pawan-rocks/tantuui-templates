import type { IconName } from "../components/common/Icon";
import { categories } from "./categories";

export interface NavLink { label: string; to: string }
export interface MegaColumn { title: string; links: NavLink[] }

export const primaryNav: NavLink[] = [
  { label: "Deals", to: "/deals" },
  { label: "New Arrivals", to: "/products?sort=new" },
  { label: "Best Sellers", to: "/products?sort=popular" },
  { label: "Offers", to: "/offers" },
];

export const footerColumns: MegaColumn[] = [
  { title: "Shop", links: [
    { label: "All categories", to: "/categories" },
    { label: "Offers", to: "/offers" },
    { label: "Deals of the day", to: "/deals" },
    { label: "Compare products", to: "/compare" },
  ] },
  { title: "Account", links: [
    { label: "My profile", to: "/account/profile" },
    { label: "My orders", to: "/account/orders" },
    { label: "Track order", to: "/account/tracking" },
    { label: "Returns & refunds", to: "/account/returns" },
  ] },
  { title: "Company", links: [
    { label: "About us", to: "/about" },
    { label: "Contact us", to: "/contact" },
    { label: "FAQ", to: "/faq" },
  ] },
  { title: "Legal", links: [
    { label: "Privacy policy", to: "/privacy" },
    { label: "Terms & conditions", to: "/terms" },
  ] },
];

export const accountNav = [
  { label: "Profile", to: "/account/profile", icon: "user" },
  { label: "My Orders", to: "/account/orders", icon: "package" },
  { label: "Order Tracking", to: "/account/tracking", icon: "truck" },
  { label: "Addresses", to: "/account/addresses", icon: "pin" },
  { label: "Payment Methods", to: "/account/payments", icon: "card" },
  { label: "Wishlist", to: "/wishlist", icon: "heart" },
  { label: "Returns", to: "/account/returns", icon: "refresh" },
  { label: "Refunds", to: "/account/refunds", icon: "wallet" },
] as const;

export const usp = [
  { icon: "truck", title: "Free Delivery", text: "On orders above ₹999" },
  { icon: "refresh", title: "Easy Returns", text: "7 days hassle-free" },
  { icon: "shield", title: "Secure Payment", text: "100% safe & secure" },
  { icon: "headset", title: "24x7 Support", text: "Always here for you" },
] as const;

/** Multi-level side navigation (up to 3 levels). */
export interface SideNode {
  label: string;
  to?: string;
  icon?: IconName;
  emoji?: string;
  children?: SideNode[];
}

const enc = encodeURIComponent;

export const sideNav: SideNode[] = [
  { label: "Home", to: "/", icon: "home" },
  {
    label: "Shop by Category",
    icon: "grid",
    children: categories.map((c) => ({
      label: c.name,
      emoji: c.emoji,
      to: `/products?category=${c.id}`,
      children: c.children.map((ch) => ({
        label: ch,
        children: [
          { label: `All ${ch}`, to: `/search?q=${enc(ch)}` },
          { label: "New arrivals", to: `/products?category=${c.id}&sort=new` },
          { label: "Top rated", to: `/products?category=${c.id}&sort=rating` },
          { label: "Under ₹999", to: `/products?category=${c.id}&max=999` },
        ],
      })),
    })),
  },
  {
    label: "Offers & Deals",
    icon: "tag",
    children: [
      { label: "Deals of the Day", to: "/deals" },
      { label: "Coupons & Offers", to: "/offers" },
      { label: "Best Sellers", to: "/products?sort=popular" },
      { label: "New Arrivals", to: "/products?sort=new" },
    ],
  },
  {
    label: "My Shopping",
    icon: "cart",
    children: [
      { label: "Cart", to: "/cart" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Compare products", to: "/compare" },
    ],
  },
  {
    label: "My Account",
    icon: "user",
    children: [
      { label: "Profile", to: "/account/profile" },
      { label: "Orders", to: "/account/orders" },
      { label: "Order tracking", to: "/account/tracking" },
      { label: "Addresses", to: "/account/addresses" },
      { label: "Payment methods", to: "/account/payments" },
      { label: "Returns & refunds", to: "/account/returns" },
    ],
  },
  {
    label: "Help & Info",
    icon: "info",
    children: [
      { label: "About us", to: "/about" },
      { label: "Contact us", to: "/contact" },
      { label: "FAQ", to: "/faq" },
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms & conditions", to: "/terms" },
    ],
  },
];

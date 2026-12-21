/** Mock catalog. Imagery is an emoji on a TantuUI tone tint, so the template needs no image assets. */
export type Tone = "brand-primary" | "brand-pink" | "info" | "teal" | "orange" | "rose" | "indigo" | "mint" | "warning";

export interface Category {
  slug: string;
  name: string;
  emoji: string;
  tone: Tone;
  subs: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  sub: string;
  emoji: string;
  tone: Tone;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  colors: { name: string; tone: Tone }[];
  sizes: string[];
  isNew?: boolean;
  description: string;
  details: string[];
}

export const categories: Category[] = [
  { slug: "women", name: "Women", emoji: "👗", tone: "brand-pink", subs: ["Dresses", "Tops", "Bottoms", "Kurtas", "Sports & Fitness"] },
  { slug: "men", name: "Men", emoji: "👔", tone: "info", subs: ["Shirts", "T-Shirts", "Jeans", "Jackets"] },
  { slug: "kids", name: "Kids", emoji: "🧸", tone: "warning", subs: ["Boys", "Girls", "Infants"] },
  { slug: "accessories", name: "Accessories", emoji: "👟", tone: "brand-primary", subs: ["Footwear", "Bags", "Watches", "Jewellery"] },
  { slug: "beauty", name: "Beauty", emoji: "💄", tone: "rose", subs: ["Makeup", "Skincare", "Fragrance"] },
];

const sizesAlpha = ["XS", "S", "M", "L", "XL"];
const palette = {
  lavender: { name: "Lavender", tone: "brand-primary" as Tone },
  pink: { name: "Blush", tone: "brand-pink" as Tone },
  blue: { name: "Denim", tone: "info" as Tone },
  teal: { name: "Teal", tone: "teal" as Tone },
  rose: { name: "Rose", tone: "rose" as Tone },
  sand: { name: "Sand", tone: "warning" as Tone },
};

const blurb = "Cut from a soft, breathable fabric with a clean finish and a flattering fit. Easy to style for work, weekends and everything between.";
const details = ["Regular fit", "Machine wash cold", "Breathable cotton blend", "Imported"];

export const products: Product[] = [
  { id: "belted-wrap-dress", name: "Belted Wrap Dress", brand: "Tantu Studio", category: "women", sub: "Dresses", emoji: "👗", tone: "brand-primary", price: 2499, mrp: 3199, rating: 4.8, reviews: 339, colors: [palette.lavender, palette.pink, palette.blue], sizes: sizesAlpha, isNew: true, description: blurb, details },
  { id: "linen-shirt", name: "Linen Shirt", brand: "Linen & Co", category: "women", sub: "Tops", emoji: "👚", tone: "brand-pink", price: 1299, mrp: 1799, rating: 4.4, reviews: 128, colors: [palette.pink, palette.sand], sizes: sizesAlpha, description: blurb, details },
  { id: "floral-midi-dress", name: "Floral Midi Dress", brand: "Bloom", category: "women", sub: "Dresses", emoji: "🌸", tone: "rose", price: 1799, mrp: 2499, rating: 4.6, reviews: 212, colors: [palette.rose, palette.lavender], sizes: sizesAlpha, isNew: true, description: blurb, details },
  { id: "denim-jacket", name: "Denim Jacket", brand: "Indigo Lane", category: "women", sub: "Tops", emoji: "🧥", tone: "info", price: 2199, mrp: 2999, rating: 4.5, reviews: 187, colors: [palette.blue, palette.teal], sizes: sizesAlpha, description: blurb, details },
  { id: "pleated-skirt", name: "Pleated Skirt", brand: "Tantu Studio", category: "women", sub: "Bottoms", emoji: "🩱", tone: "brand-primary", price: 1499, mrp: 1999, rating: 4.3, reviews: 96, colors: [palette.lavender, palette.sand], sizes: sizesAlpha, description: blurb, details },
  { id: "knit-sweater", name: "Knit Sweater", brand: "Knit House", category: "women", sub: "Tops", emoji: "🧶", tone: "brand-pink", price: 1999, mrp: 2799, rating: 4.7, reviews: 254, colors: [palette.pink, palette.lavender, palette.teal], sizes: sizesAlpha, description: blurb, details },
  { id: "cotton-kurta", name: "Cotton Kurta Set", brand: "Desi Thread", category: "women", sub: "Kurtas", emoji: "🥻", tone: "orange", price: 1699, mrp: 2299, rating: 4.5, reviews: 143, colors: [palette.sand, palette.rose], sizes: sizesAlpha, description: blurb, details },
  { id: "yoga-set", name: "Active Yoga Set", brand: "Flex", category: "women", sub: "Sports & Fitness", emoji: "🧘", tone: "teal", price: 1899, mrp: 2599, rating: 4.6, reviews: 171, colors: [palette.teal, palette.lavender], sizes: sizesAlpha, description: blurb, details },
  { id: "oxford-shirt", name: "Oxford Shirt", brand: "Gentry", category: "men", sub: "Shirts", emoji: "👔", tone: "info", price: 1599, mrp: 2199, rating: 4.4, reviews: 301, colors: [palette.blue, palette.sand], sizes: sizesAlpha, description: blurb, details },
  { id: "slim-jeans", name: "Slim Fit Jeans", brand: "Indigo Lane", category: "men", sub: "Jeans", emoji: "👖", tone: "indigo", price: 1999, mrp: 2799, rating: 4.5, reviews: 412, colors: [palette.blue], sizes: ["28", "30", "32", "34", "36"], description: blurb, details },
  { id: "bomber-jacket", name: "Bomber Jacket", brand: "Gentry", category: "men", sub: "Jackets", emoji: "🧥", tone: "teal", price: 2999, mrp: 3999, rating: 4.7, reviews: 188, colors: [palette.teal, palette.sand], sizes: sizesAlpha, isNew: true, description: blurb, details },
  { id: "kids-dungaree", name: "Kids Dungaree Set", brand: "Little Tantu", category: "kids", sub: "Girls", emoji: "🧒", tone: "warning", price: 999, mrp: 1399, rating: 4.6, reviews: 87, colors: [palette.sand, palette.pink], sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"], description: blurb, details },
  { id: "leather-sneakers", name: "Leather Sneakers", brand: "Stride", category: "accessories", sub: "Footwear", emoji: "👟", tone: "mint", price: 2799, mrp: 3599, rating: 4.5, reviews: 266, colors: [palette.sand, palette.teal], sizes: ["6", "7", "8", "9", "10"], description: blurb, details },
  { id: "tote-bag", name: "Everyday Tote Bag", brand: "Tantu Studio", category: "accessories", sub: "Bags", emoji: "👜", tone: "brand-primary", price: 1899, mrp: 2499, rating: 4.7, reviews: 198, colors: [palette.lavender, palette.rose], sizes: ["One size"], description: blurb, details },
  { id: "matte-lipstick", name: "Matte Lipstick", brand: "Glow", category: "beauty", sub: "Makeup", emoji: "💄", tone: "rose", price: 699, mrp: 899, rating: 4.4, reviews: 523, colors: [palette.rose, palette.pink], sizes: ["One size"], description: blurb, details },
  { id: "rose-serum", name: "Rose Glow Serum", brand: "Glow", category: "beauty", sub: "Skincare", emoji: "🧴", tone: "brand-pink", price: 899, mrp: 1199, rating: 4.6, reviews: 341, colors: [palette.pink], sizes: ["30 ml"], description: blurb, details },
];

export const productById = (id: string) => products.find((p) => p.id === id);
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
export const discountPct = (p: Product) => Math.round(((p.mrp - p.price) / p.mrp) * 100);
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export interface Reviewer { name: string; rating: number; text: string; date: string }
export const reviewers: Reviewer[] = [
  { name: "Aarohi S.", rating: 5, text: "Beautiful fabric and the fit is spot on. Got compliments all evening.", date: "12 Oct 2025" },
  { name: "Meera K.", rating: 4, text: "Lovely colour, slightly long for my height but easy to hem.", date: "03 Oct 2025" },
  { name: "Priya D.", rating: 5, text: "Quality is much better than expected for the price.", date: "27 Sep 2025" },
];

export const addresses = [
  { id: "home", label: "Home", name: "Aisha Sharma", line: "12, Green Park Extension, New Delhi 110016", phone: "+91 98765 43210" },
  { id: "office", label: "Office", name: "Aisha Sharma", line: "5th Floor, Cyber Hub, Gurugram 122002", phone: "+91 98765 43210" },
];

export const sampleOrders = [
  { id: "#TS102345", date: "24 Oct 2025", status: "Delivered", total: 4998, items: ["belted-wrap-dress", "denim-jacket"] },
  { id: "#TS102211", date: "02 Oct 2025", status: "Shipped", total: 1799, items: ["floral-midi-dress"] },
  { id: "#TS101987", date: "11 Sep 2025", status: "Delivered", total: 2799, items: ["leather-sneakers"] },
];

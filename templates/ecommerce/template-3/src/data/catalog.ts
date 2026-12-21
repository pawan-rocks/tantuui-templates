/** Mock catalog. Imagery is an emoji on a TantuUI tone tint, so the template needs no image assets. */
export type Tone = "brand-blue" | "info" | "teal" | "orange" | "rose" | "indigo" | "mint" | "warning" | "brand-pink";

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
  /** Finish or colour options. */
  colors: { name: string; tone: Tone }[];
  /** Configuration options such as storage. */
  variants: string[];
  isNew?: boolean;
  stock: number;
  highlights: string[];
  specs: [string, string][];
  deal?: boolean;
}

export const categories: Category[] = [
  { slug: "electronics", name: "Electronics", emoji: "💻", tone: "brand-blue", subs: ["Laptops", "Mobiles", "Audio", "Wearables", "TVs"] },
  { slug: "fashion", name: "Fashion", emoji: "👕", tone: "brand-pink", subs: ["Men", "Women", "Footwear"] },
  { slug: "home-kitchen", name: "Home & Kitchen", emoji: "🍳", tone: "orange", subs: ["Appliances", "Cookware", "Decor"] },
  { slug: "beauty", name: "Beauty & Personal Care", emoji: "🧴", tone: "rose", subs: ["Skincare", "Grooming"] },
  { slug: "sports", name: "Sports & Outdoors", emoji: "🏏", tone: "teal", subs: ["Fitness", "Outdoor"] },
  { slug: "books", name: "Books & Stationery", emoji: "📚", tone: "indigo", subs: ["Books", "Stationery"] },
  { slug: "grocery", name: "Grocery & More", emoji: "🛒", tone: "mint", subs: ["Snacks", "Beverages"] },
];

const c = {
  midnight: { name: "Midnight", tone: "indigo" as Tone },
  silver: { name: "Silver", tone: "info" as Tone },
  white: { name: "White", tone: "info" as Tone },
  black: { name: "Black", tone: "indigo" as Tone },
  blue: { name: "Blue", tone: "brand-blue" as Tone },
  pink: { name: "Pink", tone: "brand-pink" as Tone },
  gold: { name: "Gold", tone: "warning" as Tone },
  green: { name: "Green", tone: "teal" as Tone },
};

export const products: Product[] = [
  { id: "macbook-air-m3", name: "MacBook Air M3 (13-inch)", brand: "Apple", category: "electronics", sub: "Laptops", emoji: "💻", tone: "brand-blue", price: 99900, mrp: 114900, rating: 4.7, reviews: 248, colors: [c.midnight, c.silver, c.gold], variants: ["8GB / 256GB", "8GB / 512GB", "16GB / 512GB"], isNew: true, deal: true, stock: 12,
    highlights: ["Apple M3 chip with 8-core CPU", "8 GB unified memory", "256 GB SSD storage", "13.6-inch Liquid Retina display"],
    specs: [["Processor", "Apple M3 (8-core CPU, 8-core GPU)"], ["Memory", "8 GB unified"], ["Storage", "256 GB SSD"], ["Display", "13.6-inch Liquid Retina"], ["Battery", "Up to 18 hours"], ["Weight", "1.24 kg"]] },
  { id: "iphone-16", name: "iPhone 16 (128 GB)", brand: "Apple", category: "electronics", sub: "Mobiles", emoji: "📱", tone: "info", price: 79900, mrp: 84900, rating: 4.6, reviews: 512, colors: [c.black, c.pink, c.blue], variants: ["128 GB", "256 GB", "512 GB"], isNew: true, stock: 30,
    highlights: ["A18 chip", "48 MP Fusion camera", "6.1-inch Super Retina XDR", "All-day battery"],
    specs: [["Chip", "A18"], ["Display", "6.1-inch Super Retina XDR"], ["Camera", "48 MP + 12 MP"], ["Battery", "Up to 22 hours video"], ["Water resistance", "IP68"], ["Weight", "170 g"]] },
  { id: "airpods-pro", name: "AirPods Pro (2nd gen)", brand: "Apple", category: "electronics", sub: "Audio", emoji: "🎧", tone: "teal", price: 24900, mrp: 26900, rating: 4.7, reviews: 1024, colors: [c.white], variants: ["Standard"], deal: true, stock: 54,
    highlights: ["Active noise cancellation", "Adaptive transparency", "Up to 6 hours listening", "MagSafe charging case"],
    specs: [["Noise control", "Active noise cancellation"], ["Battery", "6 h (30 h with case)"], ["Charging", "USB-C, MagSafe"], ["Water resistance", "IPX4"]] },
  { id: "sony-headphones", name: "Sony WH-1000XM5 Headphones", brand: "Sony", category: "electronics", sub: "Audio", emoji: "🎧", tone: "indigo", price: 26990, mrp: 34990, rating: 4.6, reviews: 876, colors: [c.black, c.silver], variants: ["Standard"], deal: true, stock: 22,
    highlights: ["Industry leading noise cancelling", "30 hour battery", "Multipoint connection", "Speak-to-chat"],
    specs: [["Driver", "30 mm"], ["Battery", "30 hours"], ["Connectivity", "Bluetooth 5.2"], ["Weight", "250 g"]] },
  { id: "smart-watch", name: "Apple Watch Series 10", brand: "Apple", category: "electronics", sub: "Wearables", emoji: "⌚", tone: "rose", price: 46900, mrp: 49900, rating: 4.5, reviews: 330, colors: [c.black, c.silver, c.pink], variants: ["42 mm", "46 mm"], isNew: true, stock: 18,
    highlights: ["Largest, brightest display", "ECG and blood oxygen", "Fast charging", "Water resistant 50 m"],
    specs: [["Display", "Always-on Retina"], ["Sensors", "ECG, SpO2, temperature"], ["Battery", "Up to 18 hours"], ["Water resistance", "50 m"]] },
  { id: "galaxy-s24", name: "Samsung Galaxy S24 Ultra", brand: "Samsung", category: "electronics", sub: "Mobiles", emoji: "📱", tone: "brand-blue", price: 109999, mrp: 129999, rating: 4.5, reviews: 640, colors: [c.black, c.gold, c.green], variants: ["256 GB", "512 GB"], deal: true, stock: 9,
    highlights: ["200 MP camera", "Snapdragon 8 Gen 3", "6.8-inch Dynamic AMOLED", "S Pen included"],
    specs: [["Processor", "Snapdragon 8 Gen 3"], ["Display", "6.8-inch QHD+ AMOLED"], ["Camera", "200 MP main"], ["Battery", "5000 mAh"]] },
  { id: "dell-xps", name: "Dell XPS 13 Laptop", brand: "Dell", category: "electronics", sub: "Laptops", emoji: "💻", tone: "info", price: 119990, mrp: 139990, rating: 4.3, reviews: 117, colors: [c.silver], variants: ["16GB / 512GB", "32GB / 1TB"], stock: 6,
    highlights: ["Intel Core Ultra 7", "13.4-inch OLED InfinityEdge", "CNC aluminium body", "Windows 11 Home"],
    specs: [["Processor", "Intel Core Ultra 7"], ["Display", "13.4-inch OLED"], ["Memory", "16 GB LPDDR5X"], ["Weight", "1.19 kg"]] },
  { id: "lg-oled-tv", name: "LG 55-inch OLED 4K Smart TV", brand: "LG", category: "electronics", sub: "TVs", emoji: "📺", tone: "indigo", price: 89990, mrp: 139990, rating: 4.6, reviews: 205, colors: [c.black], variants: ["55 inch", "65 inch"], deal: true, stock: 7,
    highlights: ["Self-lit OLED pixels", "α9 Gen6 AI processor", "Dolby Vision and Atmos", "webOS smart platform"],
    specs: [["Resolution", "4K UHD"], ["Refresh rate", "120 Hz"], ["HDMI", "4 ports (2.1)"], ["Audio", "40 W, Dolby Atmos"]] },
  { id: "running-shoes", name: "Ultraboost Running Shoes", brand: "Adidas", category: "fashion", sub: "Footwear", emoji: "👟", tone: "teal", price: 10999, mrp: 17999, rating: 4.4, reviews: 410, colors: [c.black, c.white, c.blue], variants: ["UK 7", "UK 8", "UK 9", "UK 10"], deal: true, stock: 40,
    highlights: ["Responsive Boost cushioning", "Primeknit upper", "Continental rubber outsole"],
    specs: [["Upper", "Primeknit"], ["Sole", "Continental rubber"], ["Drop", "10 mm"]] },
  { id: "denim-jacket", name: "Classic Denim Jacket", brand: "Levi's", category: "fashion", sub: "Men", emoji: "🧥", tone: "info", price: 3499, mrp: 5999, rating: 4.3, reviews: 188, colors: [c.blue, c.black], variants: ["S", "M", "L", "XL"], stock: 35,
    highlights: ["100% cotton denim", "Regular fit", "Button front"],
    specs: [["Material", "Cotton denim"], ["Fit", "Regular"], ["Care", "Machine wash"]] },
  { id: "air-fryer", name: "Philips Digital Air Fryer 4.1 L", brand: "Philips", category: "home-kitchen", sub: "Appliances", emoji: "🍟", tone: "orange", price: 7499, mrp: 11995, rating: 4.4, reviews: 920, colors: [c.black], variants: ["4.1 L"], deal: true, stock: 28,
    highlights: ["Rapid Air technology", "Up to 90% less fat", "7 preset programs"],
    specs: [["Capacity", "4.1 L"], ["Power", "1400 W"], ["Presets", "7"]] },
  { id: "face-serum", name: "Vitamin C Face Serum", brand: "Glow", category: "beauty", sub: "Skincare", emoji: "🧴", tone: "rose", price: 599, mrp: 899, rating: 4.2, reviews: 1503, colors: [c.gold], variants: ["30 ml"], stock: 120,
    highlights: ["10% Vitamin C", "Brightening", "Dermatologist tested"],
    specs: [["Volume", "30 ml"], ["Skin type", "All"]] },
  { id: "yoga-mat", name: "Anti-slip Yoga Mat 6 mm", brand: "Flex", category: "sports", sub: "Fitness", emoji: "🧘", tone: "teal", price: 799, mrp: 1499, rating: 4.3, reviews: 640, colors: [c.green, c.pink], variants: ["6 mm"], stock: 75,
    highlights: ["Non-slip texture", "6 mm cushioning", "Carry strap"],
    specs: [["Thickness", "6 mm"], ["Material", "TPE"]] },
  { id: "atomic-habits", name: "Atomic Habits", brand: "Penguin", category: "books", sub: "Books", emoji: "📘", tone: "indigo", price: 399, mrp: 799, rating: 4.8, reviews: 4012, colors: [c.blue], variants: ["Paperback"], stock: 200,
    highlights: ["Bestselling self-help", "320 pages", "English"],
    specs: [["Author", "James Clear"], ["Pages", "320"], ["Language", "English"]] },
  { id: "mixed-nuts", name: "Premium Mixed Nuts 1 kg", brand: "NutriFarm", category: "grocery", sub: "Snacks", emoji: "🥜", tone: "mint", price: 899, mrp: 1250, rating: 4.4, reviews: 760, colors: [c.gold], variants: ["500 g", "1 kg"], stock: 90,
    highlights: ["Almonds, cashews, raisins", "No added sugar", "Resealable pack"],
    specs: [["Weight", "1 kg"], ["Shelf life", "6 months"]] },
];

export const productById = (id: string) => products.find((p) => p.id === id);
export const categoryBySlug = (slug: string) => categories.find((x) => x.slug === slug);
export const discountPct = (p: Product) => Math.round(((p.mrp - p.price) / p.mrp) * 100);
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const brands = [...new Set(products.map((p) => p.brand))].sort();

export interface Reviewer { name: string; rating: number; title: string; text: string; date: string }
export const reviewers: Reviewer[] = [
  { name: "Rahul V.", rating: 5, title: "Blazing fast", text: "Does everything I throw at it without a hiccup. Battery easily lasts the workday.", date: "18 Oct 2025" },
  { name: "Sneha P.", rating: 4, title: "Great value on the deal", text: "Packaging was perfect and delivery came a day early.", date: "09 Oct 2025" },
  { name: "Imran A.", rating: 5, title: "Worth the upgrade", text: "Display and speakers are a big step up from my old one.", date: "30 Sep 2025" },
];

export const addresses = [
  { id: "home", label: "Home", name: "Rohan Mehta", line: "B-402, Sector 62, Noida, Uttar Pradesh 201301", phone: "+91 98100 12345" },
  { id: "office", label: "Office", name: "Rohan Mehta", line: "Tower C, DLF Cyber City, Gurugram 122002", phone: "+91 98100 12345" },
];

export interface TrackStep { label: string; at: string; note: string; done: boolean }
export interface OrderRecord {
  id: string; date: string; status: "Placed" | "Packed" | "Out for Delivery" | "Delivered" | "Returned";
  total: number; items: string[]; eta: string; steps: TrackStep[];
}
export const orders: OrderRecord[] = [
  { id: "#TM102346", date: "20 Dec 2024", status: "Out for Delivery", total: 119900, items: ["macbook-air-m3", "airpods-pro"], eta: "Today by 8 PM", steps: [
    { label: "Order Placed", at: "20 Dec, 10:24 AM", note: "We have received your order.", done: true },
    { label: "Packed", at: "20 Dec, 04:10 PM", note: "Packed and ready to ship.", done: true },
    { label: "Out for Delivery", at: "22 Dec, 09:05 AM", note: "Your package is with the delivery partner.", done: true },
    { label: "Delivered", at: "Expected today", note: "Arriving by 8 PM.", done: false },
  ] },
  { id: "#TM101870", date: "02 Nov 2025", status: "Delivered", total: 26990, items: ["sony-headphones"], eta: "Delivered 05 Nov", steps: [
    { label: "Order Placed", at: "02 Nov, 11:00 AM", note: "We have received your order.", done: true },
    { label: "Packed", at: "02 Nov, 06:30 PM", note: "Packed and ready to ship.", done: true },
    { label: "Out for Delivery", at: "05 Nov, 08:40 AM", note: "Your package is with the delivery partner.", done: true },
    { label: "Delivered", at: "05 Nov, 01:15 PM", note: "Handed over to you.", done: true },
  ] },
  { id: "#TM101452", date: "14 Sep 2025", status: "Returned", total: 10999, items: ["running-shoes"], eta: "Refund processed", steps: [
    { label: "Order Placed", at: "14 Sep, 09:00 AM", note: "We have received your order.", done: true },
    { label: "Packed", at: "14 Sep, 02:00 PM", note: "Packed and ready to ship.", done: true },
    { label: "Out for Delivery", at: "16 Sep, 10:00 AM", note: "Your package is with the delivery partner.", done: true },
    { label: "Delivered", at: "16 Sep, 04:00 PM", note: "Return picked up on 20 Sep.", done: true },
  ] },
];
export const orderById = (id: string) => orders.find((o) => o.id === id);

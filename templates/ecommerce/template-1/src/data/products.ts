import type { Product, Review, Tone } from "../types";

/** Resolves a file in public/ against the base path so images work under /ecommerce/template-1/. */
const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const reviews = (seed: number): Review[] => [
  { id: `r${seed}-1`, author: "Aarav S.", rating: 5, date: "12 Dec 2025", title: "Exactly as described", body: "Great quality and fast delivery. The fit and finish are better than I expected for the price.", verified: true },
  { id: `r${seed}-2`, author: "Meera K.", rating: 4, date: "02 Dec 2025", title: "Good value", body: "Happy with the purchase. Packaging could be better, but the product itself is solid.", verified: true },
  { id: `r${seed}-3`, author: "Rohan P.", rating: 4, date: "21 Nov 2025", title: "Worth it", body: "Using it daily for a month now with no complaints. Would recommend to friends.", verified: false },
];

interface Seed {
  id: string; name: string; brand: string; category: string; emoji: string; tone: Tone;
  price: number; mrp: number; rating: number; reviewCount: number;
  colors?: string[]; sizes?: string[]; tags?: string[]; stock?: number; dealEndsIn?: string;
  highlights: string[]; specs: Record<string, string>;
}

const make = (s: Seed, n: number): Product => ({
  id: s.id, name: s.name, brand: s.brand, category: s.category, emoji: s.emoji, tone: s.tone,
  image: asset(`product-images/${s.id}.jpg`),
  imageLarge: asset(`product-images/large/${s.id}.jpg`),
  price: s.price, mrp: s.mrp, rating: s.rating, reviewCount: s.reviewCount,
  colors: s.colors ?? [], sizes: s.sizes ?? [], tags: s.tags ?? [], stock: s.stock ?? 25,
  dealEndsIn: s.dealEndsIn,
  description: `${s.name} by ${s.brand}. Designed for everyday use with quality materials, a comfortable feel and a finish that lasts. Backed by a 1 year brand warranty and 7 day easy returns.`,
  highlights: s.highlights, specs: s.specs, reviews: reviews(n),
});

const clothingSizes = ["S", "M", "L", "XL", "XXL"];
const shoeSizes = ["7", "8", "9", "10", "11"];
const colorSet = ["Violet", "Navy", "Rose", "Black"];

export const products: Product[] = [
  make({ id: "running-sneakers", name: "Running Sneakers", brand: "Stride", category: "sports", emoji: "👟", tone: "brand-primary", price: 4999, mrp: 6999, rating: 4.5, reviewCount: 1280, colors: ["Navy", "Violet", "Rose"], sizes: shoeSizes, tags: ["new", "popular"], dealEndsIn: "08:45:12", highlights: ["Breathable mesh upper", "Cushioned EVA midsole", "Slip-resistant outsole", "Lightweight at 260 g"], specs: { Material: "Mesh / EVA", Fit: "True to size", Weight: "260 g", Warranty: "6 months" } }, 1),
  make({ id: "casual-tshirt", name: "Casual Cotton T-Shirt", brand: "Urban Loom", category: "fashion", emoji: "👕", tone: "info", price: 999, mrp: 1499, rating: 4.2, reviewCount: 842, colors: colorSet, sizes: clothingSizes, tags: ["popular"], highlights: ["100% combed cotton", "Regular fit", "Pre-shrunk fabric", "Machine washable"], specs: { Material: "Cotton", Fit: "Regular", Care: "Machine wash", Origin: "India" } }, 2),
  make({ id: "wireless-headphones", name: "Wireless Over-Ear Headphones", brand: "Sonique", category: "electronics", emoji: "🎧", tone: "indigo", price: 2999, mrp: 4999, rating: 4.6, reviewCount: 3410, colors: ["Black", "Violet"], tags: ["popular", "deal"], dealEndsIn: "05:20:44", highlights: ["Active noise cancellation", "40 hour battery", "Bluetooth 5.3", "Built-in microphone"], specs: { Battery: "40 hours", Bluetooth: "5.3", Weight: "250 g", Warranty: "1 year" } }, 3),
  make({ id: "smart-watch", name: "Smart Watch Series 5", brand: "Pulse", category: "electronics", emoji: "⌚", tone: "teal", price: 4499, mrp: 7999, rating: 4.4, reviewCount: 2150, colors: ["Black", "Navy", "Rose"], tags: ["new", "deal"], dealEndsIn: "11:05:30", highlights: ["1.8 inch AMOLED display", "Heart rate and SpO2", "7 day battery", "5 ATM water resistance"], specs: { Display: "1.8 inch AMOLED", Battery: "7 days", Water: "5 ATM", Warranty: "1 year" } }, 4),
  make({ id: "classic-backpack", name: "Classic Backpack 25L", brand: "Trailmate", category: "fashion", emoji: "🎒", tone: "orange", price: 1999, mrp: 2999, rating: 4.3, reviewCount: 640, colors: ["Black", "Navy"], tags: ["popular"], highlights: ["Water resistant fabric", "Padded laptop sleeve", "Ergonomic straps", "25 litre capacity"], specs: { Capacity: "25 L", Material: "Polyester", Laptop: "Up to 15.6 inch", Warranty: "1 year" } }, 5),
  make({ id: "denim-jacket", name: "Classic Leather Biker Jacket", brand: "Urban Loom", category: "fashion", emoji: "🧥", tone: "info", price: 2799, mrp: 3999, rating: 4.1, reviewCount: 312, colors: ["Black"], sizes: clothingSizes, tags: ["new"], highlights: ["Faux leather shell", "Asymmetric zip front", "Quilted lining", "Slim fit"], specs: { Material: "Faux leather", Fit: "Slim", Care: "Wipe clean", Origin: "India" } }, 6),
  make({ id: "yoga-mat", name: "Anti-Slip Yoga Mat", brand: "FlexFit", category: "sports", emoji: "🧘", tone: "mint", price: 799, mrp: 1299, rating: 4.4, reviewCount: 905, colors: ["Violet", "Teal"], tags: ["deal"], dealEndsIn: "03:12:09", highlights: ["6 mm thick cushioning", "Anti-slip texture", "Carry strap included", "Eco friendly TPE"], specs: { Thickness: "6 mm", Size: "183 x 61 cm", Material: "TPE", Warranty: "6 months" } }, 7),
  make({ id: "lipstick-set", name: "Matte Lipstick Set (4)", brand: "Glow & Co", category: "beauty", emoji: "💄", tone: "brand-pink", price: 1299, mrp: 1899, rating: 4.5, reviewCount: 1740, colors: ["Rose", "Berry", "Nude", "Red"], tags: ["popular"], highlights: ["Long lasting matte finish", "Vitamin E enriched", "Cruelty free", "Set of four shades"], specs: { Finish: "Matte", Quantity: "4 x 3.5 g", Type: "Bullet", Origin: "India" } }, 8),
  make({ id: "ceramic-vase", name: "Pampas Grass & Ceramic Vase Set", brand: "Casa Nova", category: "home", emoji: "🏺", tone: "orange", price: 1499, mrp: 2199, rating: 4.0, reviewCount: 188, colors: ["White", "Violet"], tags: ["new"], highlights: ["Hand glazed ceramic", "Waterproof inside", "Height 28 cm", "Gift ready packaging"], specs: { Material: "Ceramic", Height: "28 cm", Care: "Hand wash", Origin: "India" } }, 9),
  make({ id: "bestseller-novel", name: "Milk and Honey (Paperback)", brand: "Andrews McMeel", category: "books", emoji: "📖", tone: "indigo", price: 399, mrp: 599, rating: 4.7, reviewCount: 5230, tags: ["popular"], highlights: ["Paperback edition", "Poetry collection", "English", "International bestseller"], specs: { Format: "Paperback", Genre: "Poetry", Language: "English", Publisher: "Andrews McMeel" } }, 10),
  make({ id: "plush-bear", name: "Plush Teddy Bear 40 cm", brand: "Cuddlz", category: "toys", emoji: "🧸", tone: "rose", price: 699, mrp: 999, rating: 4.6, reviewCount: 760, colors: ["Brown", "Rose"], tags: ["popular", "deal"], dealEndsIn: "02:40:55", highlights: ["Ultra soft fabric", "Safe for ages 3+", "Machine washable", "Hypoallergenic filling"], specs: { Height: "40 cm", Age: "3+ years", Material: "Plush", Care: "Machine wash" } }, 11),
  make({ id: "bluetooth-speaker", name: "Portable Bluetooth Speaker", brand: "Sonique", category: "electronics", emoji: "🔊", tone: "info", price: 1799, mrp: 2999, rating: 4.3, reviewCount: 1980, colors: ["Black", "Navy"], tags: ["deal"], dealEndsIn: "06:30:00", highlights: ["20 W stereo sound", "12 hour playtime", "IPX6 waterproof", "Built-in power bank"], specs: { Output: "20 W", Playtime: "12 hours", Water: "IPX6", Warranty: "1 year" } }, 12),
  make({ id: "leather-wallet", name: "Genuine Leather Wallet", brand: "Tanner", category: "fashion", emoji: "👛", tone: "brand-primary", price: 899, mrp: 1599, rating: 4.2, reviewCount: 455, colors: ["Black", "Brown"], tags: ["popular"], highlights: ["Full grain leather", "6 card slots", "RFID protection", "Slim profile"], specs: { Material: "Leather", Slots: "6 cards", RFID: "Yes", Warranty: "6 months" } }, 13),
  make({ id: "cookware-set", name: "Enamel Cast Iron Dutch Oven", brand: "Casa Nova", category: "home", emoji: "🍳", tone: "warning", price: 3299, mrp: 5499, rating: 4.4, reviewCount: 930, tags: ["deal"], dealEndsIn: "09:15:20", highlights: ["Enamel coated cast iron", "Induction compatible", "Tight fitting lid", "5 litre capacity"], specs: { Capacity: "5 L", Material: "Cast iron", Induction: "Yes", Warranty: "2 years" } }, 14),
  make({ id: "face-serum", name: "Nourishing Body Lotion", brand: "Glow & Co", category: "beauty", emoji: "🧴", tone: "warning", price: 649, mrp: 899, rating: 4.3, reviewCount: 2210, tags: ["new"], highlights: ["24 hour moisture", "Shea butter and vitamin E", "Suitable for all skin types", "200 ml"], specs: { Volume: "200 ml", Type: "Body lotion", Skin: "All types", Origin: "India" } }, 15),
  make({ id: "cycling-helmet", name: "Road Cycling Starter Kit", brand: "Stride", category: "sports", emoji: "🚴", tone: "teal", price: 2199, mrp: 3199, rating: 4.1, reviewCount: 198, colors: ["Black", "Violet"], sizes: ["M", "L"], tags: ["new"], highlights: ["Ventilated helmet", "Breathable race jersey", "Padded cycling shorts", "Reflective details"], specs: { Includes: "Helmet, jersey, shorts", Fit: "Race", Certification: "CPSC", Warranty: "1 year" } }, 16),
];

export const productById = (id: string) => products.find((p) => p.id === id);
export const discountPct = (p: Pick<Product, "price" | "mrp">) => Math.round(((p.mrp - p.price) / p.mrp) * 100);

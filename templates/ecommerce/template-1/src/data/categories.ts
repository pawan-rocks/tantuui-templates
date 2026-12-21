import type { Category } from "../types";

export const categories: Category[] = [
  { id: "fashion", name: "Fashion", emoji: "👗", tone: "brand-primary", count: 1240, children: ["Men", "Women", "Kids", "Footwear"] },
  { id: "electronics", name: "Electronics", emoji: "🎧", tone: "info", count: 860, children: ["Audio", "Wearables", "Cameras", "Gaming"] },
  { id: "home", name: "Home & Living", emoji: "🛋️", tone: "orange", count: 540, children: ["Furniture", "Decor", "Kitchen", "Bedding"] },
  { id: "beauty", name: "Beauty", emoji: "💄", tone: "brand-pink", count: 420, children: ["Makeup", "Skincare", "Haircare", "Fragrance"] },
  { id: "sports", name: "Sports", emoji: "👟", tone: "teal", count: 310, children: ["Running", "Fitness", "Outdoor", "Cycling"] },
  { id: "books", name: "Books", emoji: "📚", tone: "indigo", count: 980, children: ["Fiction", "Non-fiction", "Study", "Comics"] },
  { id: "toys", name: "Toys", emoji: "🧸", tone: "rose", count: 275, children: ["Soft toys", "Puzzles", "Board games", "Learning"] },
  { id: "grocery", name: "Grocery", emoji: "🥑", tone: "mint", count: 690, children: ["Fresh", "Snacks", "Beverages", "Staples"] },
];

export const categoryById = (id: string) => categories.find((c) => c.id === id);

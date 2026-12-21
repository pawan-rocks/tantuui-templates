export const faqs = [
  { q: "How long does delivery take?", a: "Standard delivery takes 4 to 6 days. Express takes 2 to 3 days and same day delivery is available in select cities." },
  { q: "What is the return policy?", a: "Most items can be returned within 7 days of delivery if unused and in original packaging. Start a return from My Orders." },
  { q: "How do refunds work?", a: "Refunds go to the original payment method within 5 to 7 business days after we receive the item." },
  { q: "Can I change my delivery address after ordering?", a: "Yes, until the order is packed. Open the order and choose Edit address, or contact support." },
  { q: "Which payment methods are accepted?", a: "Cards, UPI, net banking and cash on delivery for eligible orders." },
  { q: "How do I track my order?", a: "Open Order Tracking from your account and enter the order ID, or open the order from My Orders." },
];

export const policySections = {
  privacy: [
    { title: "Information we collect", body: "We collect the details you give us when you create an account, place an order or contact support, such as your name, email, phone number and delivery address." },
    { title: "How we use it", body: "We use your information to process orders, provide support, prevent fraud and improve the store. We do not sell your personal data." },
    { title: "Cookies", body: "We use cookies to keep you signed in, remember your cart and understand how the site is used. You can disable cookies in your browser settings." },
    { title: "Your choices", body: "You can view, update or delete your personal information from your account, or write to privacy@tantustore.example." },
  ],
  terms: [
    { title: "Using the store", body: "By using TantuStore you agree to these terms. You must be 18 or older, or use the store with a parent or guardian." },
    { title: "Orders and pricing", body: "Prices and availability can change without notice. An order is confirmed once we send you an order confirmation." },
    { title: "Returns and refunds", body: "Eligible items can be returned within 7 days of delivery. Refunds are issued to the original payment method." },
    { title: "Limitation of liability", body: "To the extent permitted by law, TantuStore is not liable for indirect or consequential losses arising from use of the store." },
  ],
};

export const offers = [
  { id: "o1", code: "WELCOME10", title: "10% off your first order", text: "Valid on orders above ₹999.", emoji: "🎁" },
  { id: "o2", code: "FREESHIP", title: "Free express delivery", text: "On orders above ₹1,999.", emoji: "🚚" },
  { id: "o3", code: "UPI5", title: "5% back with UPI", text: "Up to ₹200 on any UPI payment.", emoji: "💸" },
  { id: "o4", code: "STYLE20", title: "Flat 20% off on Fashion", text: "On selected brands.", emoji: "👗" },
];

export const coupons: Record<string, { pct: number; label: string }> = {
  WELCOME10: { pct: 10, label: "10% off" },
  STYLE20: { pct: 20, label: "20% off" },
  UPI5: { pct: 5, label: "5% off" },
};

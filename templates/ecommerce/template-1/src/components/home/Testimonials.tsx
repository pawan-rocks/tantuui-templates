import { Rating } from "../product/Rating";

const QUOTES = [
  { name: "Aarav S.", city: "Mumbai", text: "Delivery was a day early and the sneakers fit perfectly. Returns are genuinely easy too." },
  { name: "Meera K.", city: "Bengaluru", text: "Prices are better than other apps and the product pages show everything I need to decide." },
  { name: "Rohan P.", city: "Delhi", text: "Checkout is quick and tracking is clear. Support answered my question within minutes." },
] as const;

export function Testimonials() {
  return (
    <section className="block" aria-labelledby="love-title">
      <div className="block__head"><h2 id="love-title" className="block__title">Loved by 2 Million+ Shoppers</h2></div>
      <ul className="quotes">
        {QUOTES.map((q) => (
          <li key={q.name} className="quote">
            <Rating value={5} size={16} />
            <p>“{q.text}”</p>
            <div className="quote__who"><span className="review__avatar" aria-hidden="true">{q.name[0]}</span><div><strong>{q.name}</strong><small>{q.city} · Verified buyer</small></div></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

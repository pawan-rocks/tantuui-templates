import { discountPct } from "../../data/products";
import { formatPrice } from "../../hooks/format";

export function PriceDisplay({ price, mrp, size = "md" }: { price: number; mrp?: number; size?: "md" | "lg" }) {
  const hasDiscount = mrp !== undefined && mrp > price;
  return (
    <div className={`price price--${size}`}>
      <span className="price__now">{formatPrice(price)}</span>
      {hasDiscount && (
        <>
          <s className="price__mrp"><span className="sr-only">Original price </span>{formatPrice(mrp)}</s>
          <span className="price__off">{discountPct({ price, mrp })}% OFF</span>
        </>
      )}
    </div>
  );
}

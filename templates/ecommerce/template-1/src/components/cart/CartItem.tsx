import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import type { DetailedLine } from "../../hooks/useCart";
import { Icon } from "../common/Icon";
import { QuantityStepper } from "../common/QuantityStepper";
import { PriceDisplay } from "../product/PriceDisplay";
import { ProductArt } from "../product/ProductArt";
import { formatPrice } from "../../hooks/format";

interface Props {
  line: DetailedLine;
  onQty: (qty: number) => void;
  onRemove: () => void;
  onMoveToWishlist?: () => void;
}

export function CartItem({ line, onQty, onRemove, onMoveToWishlist }: Props) {
  const { product: p } = line;
  const variant = [line.color && `Color: ${line.color}`, line.size && `Size: ${line.size}`].filter(Boolean).join(" · ");
  return (
    <article className="cart-item">
      <Link to={`/products/${p.id}`} className="cart-item__media" aria-label={p.name} tabIndex={-1}>
        <ProductArt emoji={p.emoji} tone={p.tone} src={p.image} size="sm" />
      </Link>
      <div className="cart-item__info">
        <Link to={`/products/${p.id}`} className="cart-item__name">{p.name}</Link>
        <p className="cart-item__meta">{p.brand}{variant && ` · ${variant}`}</p>
        <PriceDisplay price={p.price} mrp={p.mrp} />
        <p className="cart-item__eta"><Icon name="truck" size={14} /> Delivery by {new Date(Date.now() + 4 * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</p>
        <div className="cart-item__actions">
          {onMoveToWishlist && <Button variant="plain" size="xs" onClick={onMoveToWishlist} leadingIcon={<Icon name="heart" size={14} />}>Save for later</Button>}
          <Button variant="plain" intent="danger" size="xs" onClick={onRemove} leadingIcon={<Icon name="trash" size={14} />}>Remove</Button>
        </div>
      </div>
      <div className="cart-item__side">
        <QuantityStepper value={line.qty} onChange={onQty} label={`Quantity for ${p.name}`} />
        <strong className="cart-item__total">{formatPrice(line.lineTotal)}</strong>
      </div>
    </article>
  );
}

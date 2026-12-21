import { Link } from "react-router-dom";
import { Button, Pill } from "@tantuui/react";
import { discountPct } from "../../data/products";
import { useCart } from "../../hooks/useCart";
import type { Product } from "../../types";
import { Icon } from "../common/Icon";
import { useToast } from "../common/Toast";
import { PriceDisplay } from "./PriceDisplay";
import { ProductArt } from "./ProductArt";
import { Rating } from "./Rating";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product: p, layout = "grid", showSold = false }: { product: Product; layout?: "grid" | "list"; showSold?: boolean }) {
  const { addToCart, compare, toggleCompare } = useCart();
  const toast = useToast();
  const inCompare = compare.includes(p.id);
  const sold = 35 + (p.reviewCount % 55);

  const add = () => {
    addToCart(p.id, { color: p.colors[0], size: p.sizes[0] });
    toast.show(`${p.name} added to cart`);
  };

  return (
    <article className={`product-card product-card--${layout}`}>
      <div className="product-card__media">
        <Link to={`/products/${p.id}`} aria-label={p.name} tabIndex={-1}><ProductArt emoji={p.emoji} tone={p.tone} src={p.image} /></Link>
        <div className="product-card__wish"><WishlistButton productId={p.id} name={p.name} /></div>
        <div className="product-card__badge">
          <span className="product-card__off">-{discountPct(p)}%</span>
          {p.tags.includes("new") && <Pill label="New" intent="primary" variant="solid" size="xs" />}
        </div>
      </div>
      <div className="product-card__body">
        <span className="product-card__brand">{p.brand}</span>
        <h3 className="product-card__name"><Link to={`/products/${p.id}`}>{p.name}</Link></h3>
        <Rating value={p.rating} count={p.reviewCount} />
        <PriceDisplay price={p.price} mrp={p.mrp} />
        {showSold && (
          <div className="product-card__sold">
            <progress max={100} value={sold} aria-label={`${sold}% sold`} />
            <span>{sold}% sold</span>
          </div>
        )}
        <div className="product-card__actions">
          <Button size="sm" fullWidth intent="primary" onClick={add} leadingIcon={<Icon name="cart" size={16} />}>Add to Cart</Button>
          <Button variant={inCompare ? "soft" : "outline"} intent={inCompare ? "primary" : "default"} size="sm" iconOnly aria-pressed={inCompare} aria-label={`${inCompare ? "Remove" : "Add"} ${p.name} ${inCompare ? "from" : "to"} compare`} onClick={() => { if (!toggleCompare(p.id)) toast.show("You can compare up to 4 products", "danger"); }} leadingIcon={<Icon name="compare" size={16} />} />
        </div>
      </div>
    </article>
  );
}

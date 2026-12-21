import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import type { Product } from "../data/catalog";
import { useStore } from "../hooks/useStore";
import { Icon } from "./Icon";
import { Art, Price, Rating } from "./ui";

export function ProductCard({ product: p }: { product: Product }) {
  const { wishlist, toggleWishlist, add } = useStore();
  const wished = wishlist.includes(p.id);
  return (
    <article className="pcard">
      <div className="pcard__media">
        <Link to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true"><Art emoji={p.emoji} tone={p.tone} /></Link>
        {p.isNew && <span className="pcard__new">New</span>}
        <Button className="pcard__wish" variant="plain" size="sm" iconOnly aria-pressed={wished} aria-label={`${wished ? "Remove" : "Add"} ${p.name} ${wished ? "from" : "to"} wishlist`} onClick={() => toggleWishlist(p.id)} leadingIcon={<Icon name="heart" size={18} filled={wished} />} />
      </div>
      <div className="pcard__body">
        <h3 title={p.name}><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
        <p className="pcard__brand">{p.brand}</p>
        <Rating value={p.rating} count={p.reviews} />
        <Price product={p} />
        <Button className="pcard__add" size="sm" variant="outline" intent="primary" fullWidth onClick={() => add(p.id, { color: p.colors[0].name, size: p.variants[0] })} leadingIcon={<Icon name="cart" size={16} />}>Add to Cart</Button>
      </div>
    </article>
  );
}

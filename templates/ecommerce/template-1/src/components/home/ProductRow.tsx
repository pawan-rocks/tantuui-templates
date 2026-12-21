import { useRef } from "react";
import { Button } from "@tantuui/react";
import type { Product } from "../../types";
import { Icon } from "../common/Icon";
import { ProductCard } from "../product/ProductCard";

/** Horizontal, snap-scrolling row of product cards with arrow buttons on desktop. */
export function ProductRow({ products, showSold = false, label }: { products: Product[]; showSold?: boolean; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="prow">
      <Button className="prow__btn prow__btn--prev" variant="outline" size="sm" iconOnly aria-label={`Scroll ${label} left`} onClick={() => scroll(-1)} leadingIcon={<Icon name="chevronLeft" size={18} />} />
      <ul className="prow__list" ref={ref} aria-label={label}>
        {products.map((p) => <li key={p.id}><ProductCard product={p} showSold={showSold} /></li>)}
      </ul>
      <Button className="prow__btn prow__btn--next" variant="outline" size="sm" iconOnly aria-label={`Scroll ${label} right`} onClick={() => scroll(1)} leadingIcon={<Icon name="chevronRight" size={18} />} />
    </div>
  );
}

import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";
import { ProductGrid } from "../../components/product/ProductGrid";
import { productById } from "../../data/products";
import { useCart } from "../../hooks/useCart";
import type { Product } from "../../types";

export function WishlistPage() {
  const { wishlist } = useCart();
  const items = wishlist.map(productById).filter((p): p is Product => !!p);
  return (
    <>
      <PageHeader title={`My Wishlist (${items.length} item${items.length === 1 ? "" : "s"})`} crumbs={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} />
      {items.length === 0 ? (
        <EmptyState icon="heart" title="Your wishlist is empty" text="Tap the heart on any product to save it here." action={<Link to="/products"><Button intent="primary">Discover products</Button></Link>} />
      ) : (
        <ProductGrid products={items} />
      )}
    </>
  );
}

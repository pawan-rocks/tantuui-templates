import { Shimmer } from "@tantuui/react";

export function Skeleton({ width = "100%", height = "1rem", shape = "rounded" }: { width?: string; height?: string; shape?: "rounded" | "pill" | "circle" }) {
  return <Shimmer width={width} height={height} shape={shape} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <Skeleton height="12rem" />
      <div className="product-card__body">
        <Skeleton width="40%" height="0.75rem" />
        <Skeleton width="90%" height="1rem" />
        <Skeleton width="55%" height="1rem" />
        <Skeleton height="2.25rem" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

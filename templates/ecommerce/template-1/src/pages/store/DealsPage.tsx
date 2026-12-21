import { Pill } from "@tantuui/react";
import { Link } from "react-router-dom";
import { Icon } from "../../components/common/Icon";
import { PriceDisplay } from "../../components/product/PriceDisplay";
import { ProductArt } from "../../components/product/ProductArt";
import { Listing } from "./Listing";
import { products } from "../../data/products";

export function DealsPage() {
  const hot = products.filter((p) => p.dealEndsIn);
  const top = hot[0];
  return (
    <>
      {top && (
        <Link to={`/products/${top.id}`} className="deal-hero">
          <ProductArt emoji={top.emoji} tone={top.tone} src={top.image} />
          <div>
            <Pill label="Deal of the day" intent="danger" variant="solid" size="sm" />
            <h2>{top.name}</h2>
            <PriceDisplay price={top.price} mrp={top.mrp} size="lg" />
            <span className="deal-hero__timer"><Icon name="clock" size={16} /> Ends in {top.dealEndsIn}</span>
          </div>
        </Link>
      )}
      <Listing emoji="⚡" title="Deals of the Day" description={`${hot.length} products on deal`} crumbs={[{ label: "Home", to: "/" }, { label: "Deals" }]} base={hot} />
    </>
  );
}

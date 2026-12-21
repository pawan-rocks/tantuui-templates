import { Link } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";
import { PageHeader, SectionTitle } from "../../components/common/PageHeader";
import { useToast } from "../../components/common/Toast";
import { ProductGrid } from "../../components/product/ProductGrid";
import { offers } from "../../data/content";
import { products } from "../../data/products";

export function OffersPage() {
  const toast = useToast();
  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code); toast.show(`${code} copied`); } catch { toast.show(`Use code ${code} at checkout`, "info"); }
  };
  return (
    <>
      <PageHeader title="Offers" description="Coupons and bank offers you can use today." crumbs={[{ label: "Home", to: "/" }, { label: "Offers" }]} />
      <section className="banner" aria-label="Mega deals">
        <div>
          <h2>Mega Deals</h2>
          <p>Up to 70% OFF on Fashion, Electronics &amp; More</p>
          <Link to="/deals"><Button size="lg" intent="primary">Shop Now</Button></Link>
        </div>
        <span className="banner__emoji" aria-hidden="true">🎁</span>
      </section>
      <div className="offer-grid">
        {offers.map((o) => (
          <article key={o.id} className="offer-card">
            <span className="offer-card__emoji" aria-hidden="true">{o.emoji}</span>
            <div>
              <Text as="h3" weight="bold">{o.title}</Text>
              <Text as="p" size="sm" color="secondary">{o.text}</Text>
            </div>
            <Button variant="outline" intent="primary" size="sm" onClick={() => copy(o.code)} leadingIcon={<Icon name="tag" size={14} />}>{o.code}</Button>
          </article>
        ))}
      </div>
      <SectionTitle title="Top picks on offer" to="/deals" />
      <ProductGrid products={products.filter((p) => p.mrp - p.price >= 1000).slice(0, 4)} />
    </>
  );
}

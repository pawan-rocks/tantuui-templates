import { Link } from "react-router-dom";
import { BrandsStrip } from "../../components/home/BrandsStrip";
import { BudgetTiles } from "../../components/home/BudgetTiles";
import { CategoryStrip } from "../../components/home/CategoryStrip";
import { FlashDeals } from "../../components/home/FlashDeals";
import { HeroCarousel, HeroTiles } from "../../components/home/HeroCarousel";
import { MegaBanner } from "../../components/home/MegaBanner";
import { ProductRow } from "../../components/home/ProductRow";
import { PromoBanners } from "../../components/home/PromoBanners";
import { Testimonials } from "../../components/home/Testimonials";
import { TrendingTabs } from "../../components/home/TrendingTabs";
import { UspBar } from "../../components/layout/Footer";
import { products } from "../../data/products";

export function HomePage() {
  const arrivals = products.filter((p) => p.tags.includes("new"));
  const picks = [...products].sort((a, b) => b.rating - a.rating).slice(0, 8);
  return (
    <>
      <div className="home-top">
        <HeroCarousel />
        <HeroTiles />
      </div>
      <UspBar />
      <CategoryStrip />
      <FlashDeals />
      <PromoBanners />
      <TrendingTabs />
      <MegaBanner />
      <section className="block" aria-labelledby="new-title">
        <div className="block__head">
          <h2 id="new-title" className="block__title">New Arrivals</h2>
          <Link to="/products?sort=new" className="block__link">View all</Link>
        </div>
        <ProductRow products={arrivals} label="New arrivals" />
      </section>
      <BudgetTiles />
      <BrandsStrip />
      <section className="block" aria-labelledby="top-title">
        <div className="block__head">
          <h2 id="top-title" className="block__title">Top Rated For You</h2>
          <Link to="/products?sort=rating" className="block__link">View all</Link>
        </div>
        <ProductRow products={picks} label="Top rated" />
      </section>
      <Testimonials />
    </>
  );
}

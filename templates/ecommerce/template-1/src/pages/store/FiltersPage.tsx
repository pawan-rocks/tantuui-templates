import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterSidebar } from "../../components/product/FilterSidebar";
import { emptyFilters, filterProducts, type Filters } from "../../hooks/catalog";
import { products } from "../../data/products";

/** Full page filter screen (the mobile filter flow). Applying sends the choices to the listing via the URL. */
export function FiltersPage() {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const navigate = useNavigate();
  const count = filterProducts(products, filters).length;
  const apply = () => {
    const q = new URLSearchParams();
    if (filters.categories.length === 1) q.set("category", filters.categories[0]);
    navigate(`/products?${q.toString()}`);
  };
  return (
    <>
      <PageHeader title="Filters" crumbs={[{ label: "Home", to: "/" }, { label: "Filters" }]} description="Narrow down products by category, brand, price and rating." />
      <div className="narrow card">
        <FilterSidebar filters={filters} onChange={setFilters} />
        <Button fullWidth size="lg" intent="primary" onClick={apply}>Show {count} products</Button>
      </div>
    </>
  );
}

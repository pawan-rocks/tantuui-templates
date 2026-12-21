import { Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader";
import { categories } from "../../data/categories";

export function CategoriesPage() {
  return (
    <>
      <PageHeader title="All Categories" description="Browse the full catalogue." crumbs={[{ label: "Home", to: "/" }, { label: "Categories" }]} />
      <div className="category-grid category-grid--large">
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${c.id}`} className="category-card" data-tone={c.tone}>
            <span className="category-card__emoji" aria-hidden="true">{c.emoji}</span>
            <strong>{c.name}</strong>
            <small>{c.count.toLocaleString("en-IN")} products</small>
            <span className="category-card__sub">{c.children.join(" · ")}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

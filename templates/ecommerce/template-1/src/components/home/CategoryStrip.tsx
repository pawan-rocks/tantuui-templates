import { Link } from "react-router-dom";
import { categories } from "../../data/categories";

export function CategoryStrip() {
  return (
    <nav className="cat-strip" aria-label="Shop by category">
      <ul>
        {categories.map((c) => (
          <li key={c.id}>
            <Link to={`/products?category=${c.id}`} data-tone={c.tone}>
              <span className="cat-strip__icon" aria-hidden="true">{c.emoji}</span>
              <span className="cat-strip__name">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

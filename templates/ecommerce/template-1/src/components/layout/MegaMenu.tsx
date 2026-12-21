import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { categories } from "../../data/categories";
import { Icon } from "../common/Icon";

export function MegaMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);

  return (
    <div className="mega" data-open={open} ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Button variant="plain" size="sm" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)} trailingIcon={<Icon name="chevronDown" size={16} />}>
        Categories
      </Button>
      {open && (
        <div className="mega__panel">
          {categories.map((c) => (
            <div key={c.id} className="mega__col">
              <Link to={`/products?category=${c.id}`} className="mega__title" onClick={() => setOpen(false)}>
                <span aria-hidden="true">{c.emoji}</span> {c.name}
              </Link>
              <ul>
                {c.children.map((ch) => (
                  <li key={ch}><Link to={`/products?category=${c.id}`} onClick={() => setOpen(false)}>{ch}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <Link to="/categories" className="mega__all" onClick={() => setOpen(false)}>Browse all categories</Link>
        </div>
      )}
    </div>
  );
}

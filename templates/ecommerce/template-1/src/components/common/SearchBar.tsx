import { useId, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@tantuui/react";
import { products } from "../../data/products";
import { Icon } from "./Icon";

/** Search field with live suggestions. Enter or a suggestion opens the results page. */
export function SearchBar({ initial = "", autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const listId = useId();

  const suggestions = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    return products.filter((p) => p.name.toLowerCase().includes(t) || p.brand.toLowerCase().includes(t)).slice(0, 5);
  }, [q]);

  const go = (term: string) => {
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); go(q); };

  return (
    <form className="searchbar" role="search" onSubmit={submit} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <Input
        type="search"
        size="md"
        value={q}
        autoFocus={autoFocus}
        placeholder="Search products, brands..."
        aria-label="Search products"
        aria-controls={listId}
        leadingIcon={<Icon name="search" size={18} />}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
      />
      {open && suggestions.length > 0 && (
        <ul id={listId} className="searchbar__list">
          {suggestions.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => go(p.name)}>
                <img className="searchbar__thumb" src={p.image} alt="" />
                <span>{p.name}</span>
                <span className="searchbar__brand">{p.brand}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

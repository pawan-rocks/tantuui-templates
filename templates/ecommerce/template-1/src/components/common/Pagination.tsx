import { Button } from "@tantuui/react";
import { Icon } from "./Icon";

interface Props { page: number; pageCount: number; onChange: (page: number) => void }

const windowed = (page: number, count: number): (number | "…")[] => {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const out: (number | "…")[] = [1];
  const lo = Math.max(2, page - 1);
  const hi = Math.min(count - 1, page + 1);
  if (lo > 2) out.push("…");
  for (let i = lo; i <= hi; i++) out.push(i);
  if (hi < count - 1) out.push("…");
  out.push(count);
  return out;
};

export function Pagination({ page, pageCount, onChange }: Props) {
  if (pageCount <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <Button variant="outline" size="sm" iconOnly aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} leadingIcon={<Icon name="chevronLeft" size={16} />} />
      {windowed(page, pageCount).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="pagination__gap" aria-hidden="true">…</span>
        ) : (
          <Button key={p} variant={p === page ? "solid" : "outline"} intent={p === page ? "primary" : "default"} size="sm" aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)}>
            {p}
          </Button>
        ),
      )}
      <Button variant="outline" size="sm" iconOnly aria-label="Next page" disabled={page === pageCount} onClick={() => onChange(page + 1)} leadingIcon={<Icon name="chevronRight" size={16} />} />
    </nav>
  );
}

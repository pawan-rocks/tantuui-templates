import { Icon } from "../common/Icon";

export function Rating({ value, count, size = 14 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="rating" role="img" aria-label={`Rated ${value} out of 5${count ? `, ${count.toLocaleString("en-IN")} reviews` : ""}`}>
      <span className="rating__stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= Math.round(value) ? "is-on" : "is-off"}><Icon name="star" size={size} filled /></span>
        ))}
      </span>
      <span className="rating__value" aria-hidden="true">{value.toFixed(1)}</span>
      {count !== undefined && <span className="rating__count" aria-hidden="true">({count.toLocaleString("en-IN")})</span>}
    </span>
  );
}

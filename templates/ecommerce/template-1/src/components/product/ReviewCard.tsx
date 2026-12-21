import { Pill, Text } from "@tantuui/react";
import type { Review } from "../../types";
import { Rating } from "./Rating";

export function ReviewCard({ review: r }: { review: Review }) {
  return (
    <article className="review">
      <div className="review__head">
        <span className="review__avatar" aria-hidden="true">{r.author[0]}</span>
        <div>
          <Text as="p" weight="semibold" size="sm">{r.author}</Text>
          <Text as="p" size="xs" color="secondary">{r.date}</Text>
        </div>
        {r.verified && <Pill label="Verified purchase" intent="success" variant="subtle" size="xs" />}
      </div>
      <Rating value={r.rating} />
      <Text as="h4" weight="semibold" size="sm">{r.title}</Text>
      <Text as="p" size="sm" color="secondary">{r.body}</Text>
    </article>
  );
}

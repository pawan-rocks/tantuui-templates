import { useCallback, useState } from "react";

export type PaginationItem = number | "start-ellipsis" | "end-ellipsis";

const range = (start: number, end: number): number[] =>
  end < start ? [] : Array.from({ length: end - start + 1 }, (_, i) => start + i);

/**
 * Page list for a pagination bar, e.g. `1 … 4 5 6 … 20`.
 * `boundaryCount` pages are always shown at both ends, `siblingCount` pages around the current page.
 * The list always has the same length for a given page count, so the bar does not jump while paging.
 */
export function getPaginationItems(page: number, pageCount: number, siblingCount = 1, boundaryCount = 1): PaginationItem[] {
  const startPages = range(1, Math.min(boundaryCount, pageCount));
  const endPages = range(Math.max(pageCount - boundaryCount + 1, boundaryCount + 1), pageCount);

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, pageCount - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : pageCount - 1,
  );

  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2
      ? (["start-ellipsis"] as const)
      : boundaryCount + 1 < pageCount - boundaryCount
        ? [boundaryCount + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < pageCount - boundaryCount - 1
      ? (["end-ellipsis"] as const)
      : pageCount - boundaryCount > boundaryCount
        ? [pageCount - boundaryCount]
        : []),
    ...endPages,
  ];
}

/** Controlled / uncontrolled page state. Pass `page` to control it, or `defaultPage` to let the hook own it. */
export function usePageState(page: number | undefined, defaultPage: number, onChange?: (page: number) => void) {
  const [inner, setInner] = useState(defaultPage);
  const current = page ?? inner;
  const setPage = useCallback(
    (next: number) => {
      if (page === undefined) setInner(next);
      onChange?.(next);
    },
    [page, onChange],
  );
  return [current, setPage] as const;
}

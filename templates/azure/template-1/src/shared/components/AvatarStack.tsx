import Link from "next/link";
import { avatarTone } from "@/shared/utils/avatarTone";
interface AvatarStackProps {
  initials: readonly string[];
  /** Extra people not shown, rendered as "+N" */
  more?: number;
  size?: "sm" | "md";
  /** Makes each avatar a link, e.g. to that person's profile */
  hrefFor?: (initials: string) => string;
}

/** Overlapping circular avatars, e.g. team members on a project. */
export function AvatarStack({ initials, more, size = "md", hrefFor }: AvatarStackProps) {
  const dims = size === "sm" ? "tui-w-7 tui-h-7 tui-text-3xs" : "tui-w-9 tui-h-9 tui-text-xs";
  // White ring separates the overlapping colored bubbles
  const bubble = `tui-inline-flex tui-items-center tui-justify-center tui-rounded-full tui-border-2 tui-border-white tui-font-semibold tui-shrink-0 ${dims}`;
  const more_ = "tui-bg-coal-100 tui-text-coal-700";
  return (
    <span className="tui-inline-flex tui-items-center" aria-label={`${initials.length + (more ?? 0)} people`}>
      {initials.map((i, idx) =>
        hrefFor ? (
          <Link key={`${i}-${idx}`} href={hrefFor(i)} aria-label={`Open ${i} in Team`} className={`${bubble} ${avatarTone(i)} tui-no-underline tui-focus-ring`} style={{ marginLeft: idx ? -8 : 0 }}>
            {i}
          </Link>
        ) : (
          <span key={`${i}-${idx}`} className={`${bubble} ${avatarTone(i)}`} style={{ marginLeft: idx ? -8 : 0 }} aria-hidden="true">
            {i}
          </span>
        ),
      )}
      {more ? (
        <span className={`${bubble} ${more_}`} style={{ marginLeft: -8 }} aria-hidden="true">
          +{more}
        </span>
      ) : null}
    </span>
  );
}

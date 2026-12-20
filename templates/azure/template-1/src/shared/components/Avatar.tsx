import Link from "next/link";
import { avatarTone } from "@/shared/utils/avatarTone";

interface AvatarProps {
  initials: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  /** Makes the avatar a link */
  href?: string;
}

export function Avatar({ initials, label, size = "sm", href }: AvatarProps) {
  const dims = { sm: "tui-w-5 tui-h-5 tui-text-3xs", md: "tui-w-8 tui-h-8 tui-text-xs", lg: "tui-w-14 tui-h-14 tui-text-lg" }[size];
  const circle = (
    <span
      title={label}
      className={`tui-inline-flex tui-items-center tui-justify-center tui-rounded-full ${avatarTone(initials)} tui-font-semibold tui-shrink-0 ${dims}`}
    >
      {initials}
    </span>
  );
  if (!href) return circle;
  return (
    <Link href={href} aria-label={`Open ${label ?? initials} in Team`} className="tui-inline-flex tui-no-underline tui-rounded-full tui-focus-ring">
      {circle}
    </Link>
  );
}

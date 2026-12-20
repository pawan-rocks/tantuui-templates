import type { ReactNode } from "react";
import { Shimmer, Text } from "@tantuui/react";
import { Icon } from "./Icon";
import type { IconName } from "../../types";

export function EmptyState({
  title, description, icon = "search", action,
}: {
  title: string;
  description?: string;
  icon?: IconName;
  action?: ReactNode;
}) {
  return (
    <div className="empty" role="status">
      <span className="empty__icon"><Icon name={icon} size={24} /></span>
      <Text as="h3" size="md" weight="semibold">{title}</Text>
      {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong", description, action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty empty--error" role="alert">
      <span className="empty__icon"><Icon name="help" size={24} /></span>
      <Text as="h3" size="md" weight="semibold">{title}</Text>
      {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
      {action}
    </div>
  );
}

/** Placeholder rows while content loads. */
export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <Shimmer key={i} width="100%" height="var(--tui-spacing-8)" />
      ))}
    </div>
  );
}

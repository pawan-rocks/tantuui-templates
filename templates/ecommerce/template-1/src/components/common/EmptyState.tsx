import type { ReactNode } from "react";
import { Text } from "@tantuui/react";
import { Icon, type IconName } from "./Icon";

export function EmptyState({ icon = "empty", title, text, action, tone = "default" }: { icon?: IconName; title: string; text?: string; action?: ReactNode; tone?: "default" | "danger" }) {
  return (
    <div className={`empty-state empty-state--${tone}`}>
      <span className="empty-state__icon"><Icon name={icon} size={36} /></span>
      <Text as="h2" size="xl" weight="bold">{title}</Text>
      {text && <Text as="p" size="sm" color="secondary">{text}</Text>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}

import { Text } from "@tantuui/react";
import { Icon } from "./Icon";
import type { IconName } from "../../types";

/** Card heading with a leading icon. `tone` picks which theme colour tints the icon. */
export function SectionTitle({ icon, children, tone = 1, description }: { icon: IconName; children: string; tone?: 1 | 2 | 3 | 4; description?: string }) {
  return (
    <span className="section-title">
      <span className={`section-title__icon section-title__icon--${tone}`}><Icon name={icon} size={18} /></span>
      <span className="section-title__text">
        <Text as="h2" size="md" weight="semibold">{children}</Text>
        {description && <Text as="p" size="sm" color="secondary">{description}</Text>}
      </span>
    </span>
  );
}
